import type { FastifyInstance } from "fastify";
import { getEnv } from "../config/env.js";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../auth/require-auth.js";
import { createSessionForUser, setSessionCookie } from "../auth/session.js";
import { describeDevice, QrLogins } from "../domain/qr-login.js";

const text = { type: "string", minLength: 20, maxLength: 64 } as const;
const body = (properties: Record<string, unknown>) =>
  ({
    schema: {
      body: {
        type: "object",
        properties,
        required: Object.keys(properties),
        additionalProperties: false,
      },
    },
  }) as const;

/**
 * Signing in to the website by scanning a code with the phone app:
 *   browser  POST /auth/qr           → a code to show, and a secret to keep
 *   phone    POST /auth/qr/scan      → which browser is asking
 *   phone    POST /auth/qr/answer    → yes or no, by the signed-in person
 *   browser  POST /auth/qr/claim     → waiting … then the session, once
 */
export async function registerQrLoginRoutes(app: FastifyInstance) {
  const logins = new QrLogins();
  const gone = {
    code: "QR_EXPIRED",
    message: "This code is no longer valid. Show a new one and scan again.",
  };

  app.post("/auth/qr", async (request, reply) => {
    const login = logins.open(describeDevice(request.headers["user-agent"]));
    if (!login)
      return reply.status(503).send({
        code: "BUSY",
        message: "Too many open codes. Try again in a minute.",
        traceId: request.id,
      });
    return reply.send(login);
  });

  app.post("/auth/qr/scan", body({ code: text }), async (request, reply) => {
    const user = requireAuth(request, reply);
    if (!user) return reply;
    const device = logins.scan(
      (request.body as { code: string }).code,
      user.id,
    );
    if (!device)
      return reply.status(410).send({ ...gone, traceId: request.id });
    return reply.send({ device });
  });

  app.post(
    "/auth/qr/answer",
    body({ code: text, approve: { type: "boolean" } }),
    async (request, reply) => {
      const user = requireAuth(request, reply);
      if (!user) return reply;
      const { code, approve } = request.body as {
        code: string;
        approve: boolean;
      };
      if (!logins.answer(code, user.id, approve))
        return reply.status(410).send({ ...gone, traceId: request.id });
      return reply.status(204).send();
    },
  );

  app.post("/auth/qr/claim", body({ secret: text }), async (request, reply) => {
    const claim = logins.claim((request.body as { secret: string }).secret);
    if (claim.status !== "approved") return reply.send(claim);

    const user = await prisma.user.findUnique({
      where: { id: claim.userId },
      include: { appRole: { select: { key: true, rank: true } } },
    });
    if (!user) return reply.send({ status: "expired" });

    const session = await createSessionForUser({
      userId: user.id,
      env: getEnv(),
      userAgent: request.headers["user-agent"],
      ipAddress: request.ip || undefined,
    });
    setSessionCookie(reply, session.rawToken, session.expiresAt);
    return reply.send({
      status: "approved",
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        language: user.language ?? "en",
        appRoleKey: user.appRole?.key ?? "user",
        appRoleRank: user.appRole?.rank ?? 0,
      },
      csrfToken: session.csrfToken,
      token: session.rawToken,
    });
  });
}
