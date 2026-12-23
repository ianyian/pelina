import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import type { FastifyInstance } from "fastify";
import { getEnv } from "../config/env.js";
import { createSessionForUser, setSessionCookie } from "../auth/session.js";
import { createUserWithWorkspace } from "../domain/new-user.js";
import { googleClientIds, verifyGoogleToken } from "../lib/google.js";
import { isPrismaErrorCode } from "../lib/prisma-errors.js";
import { prisma } from "../lib/prisma.js";

const include = { appRole: { select: { key: true, rank: true } } } as const;

/**
 * Signing in and signing up with Google. The page or the app gets an ID token
 * from Google and sends it here.
 *
 * When the address already has an account with a password, the password is asked
 * for once before the two are joined. Addresses are not checked at sign-up, so
 * without this somebody could prepare an account for another person's address
 * and keep access to it after that person comes in with Google.
 */
export async function registerGoogleLoginRoutes(app: FastifyInstance) {
  app.get("/auth/google", async () => googleClientIds());

  app.post(
    "/auth/google",
    {
      schema: {
        body: {
          type: "object",
          properties: {
            idToken: { type: "string", minLength: 20, maxLength: 4096 },
            password: { type: "string", minLength: 1, maxLength: 128 },
          },
          required: ["idToken"],
          additionalProperties: false,
        },
      },
    },
    async (request, reply) => {
      const { idToken, password } = request.body as {
        idToken: string;
        password?: string;
      };
      const google = await verifyGoogleToken(idToken);
      if (!google)
        return reply.status(400).send({
          code: "GOOGLE_REFUSED",
          message: "Google sign-in did not work. Please try again.",
          traceId: request.id,
        });

      const env = getEnv();
      let user = await prisma.user.findUnique({
        where: { googleSub: google.sub },
        include,
      });

      if (!user) {
        const known = await prisma.user.findUnique({
          where: { email: google.email },
          include,
        });
        if (known) {
          if (password === undefined)
            return reply.send({ needsPassword: true, email: known.email });
          if (
            known.googleSub ||
            !(await bcrypt.compare(password, known.passwordHash))
          )
            return reply.status(401).send({
              code: "INVALID_CREDENTIALS",
              message: "Invalid email or password",
              traceId: request.id,
            });
          user = await prisma.user.update({
            where: { id: known.id },
            data: { googleSub: google.sub },
            include,
          });
        } else {
          // Nobody knows this password. "Forgot password" can set a real one.
          const passwordHash = await bcrypt.hash(
            crypto.randomBytes(32).toString("base64url"),
            env.BCRYPT_ROUNDS,
          );
          try {
            await createUserWithWorkspace({
              email: google.email,
              googleSub: google.sub,
              passwordHash,
              displayName: google.name?.trim().slice(0, 80) || undefined,
            });
          } catch (error) {
            // Two taps at once: the other one made the account.
            if (!isPrismaErrorCode(error, "P2002")) throw error;
          }
          user = await prisma.user.findUnique({
            where: { googleSub: google.sub },
            include,
          });
        }
      }
      if (!user) throw new Error("The Google account could not be opened");

      const session = await createSessionForUser({
        userId: user.id,
        env,
        userAgent: request.headers["user-agent"],
        ipAddress: request.ip || undefined,
      });
      setSessionCookie(reply, session.rawToken, session.expiresAt);
      return reply.send({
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
    },
  );
}
