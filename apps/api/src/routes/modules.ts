import type { FastifyInstance } from "fastify";
import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../auth/require-auth.js";

// The squares on a person's home page. Everyone has the documents ("docs"); the
// rest is theirs to add. Each is saved on its own, so that two devices do not
// overwrite each other's boards.
const DOCS = "docs";
const MAX_MODULES = 100;

const id = { type: "string", pattern: "^[A-Za-z0-9_-]{1,40}$" } as const;
const putModuleSchema = {
  type: "object",
  properties: {
    kind: { type: "string", enum: ["website"] },
    name: { type: "string", minLength: 1, maxLength: 80 },
    // Without "https://". The app adds it, so no other kind of address gets in.
    config: {
      type: "object",
      properties: { url: { type: "string", minLength: 3, maxLength: 2000 } },
      required: ["url"],
      additionalProperties: false,
    },
    color: { type: "integer", minimum: 0, maximum: 99 },
  },
  required: ["kind", "name", "config", "color"],
  additionalProperties: false,
} as const;
const arrangeSchema = {
  type: "object",
  properties: {
    order: { type: "array", items: id, maxItems: MAX_MODULES + 1 },
    opensFirst: id,
  },
  required: ["order", "opensFirst"],
  additionalProperties: false,
} as const;
const idParams = { type: "object", properties: { id }, required: ["id"] } as const;

const shown = { id: true, kind: true, name: true, config: true, color: true, opensFirst: true } as const;

export async function registerModuleRoutes(app: FastifyInstance) {
  app.get("/me/modules", async (request, reply) => {
    const user = requireAuth(request, reply);
    if (!user) return;
    const read = () =>
      prisma.userModule.findMany({
        where: { userId: user.id },
        orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        select: shown,
      });
    let modules = await read();
    if (!modules.some((m) => m.id === DOCS)) {
      // Two devices may ask at the same moment.
      await prisma.userModule.createMany({
        data: [{ userId: user.id, id: DOCS, kind: DOCS, opensFirst: !modules.some((m) => m.opensFirst) }],
        skipDuplicates: true,
      });
      modules = await read();
    }
    return reply.send({ modules });
  });

  // Adds a module, or changes it when it is there already.
  app.put("/me/modules/:id", { schema: { params: idParams, body: putModuleSchema } }, async (request, reply) => {
    const user = requireAuth(request, reply);
    if (!user) return;
    const { id } = request.params as { id: string };
    const { kind, name, config, color } = request.body as {
      kind: string;
      name: string;
      config: Prisma.InputJsonObject;
      color: number;
    };
    const fail = (message: string) =>
      reply.status(400).send({ code: "INVALID_MODULE", message, traceId: request.id });
    if (id === DOCS) return fail("The documents cannot be changed");
    const others = await prisma.userModule.aggregate({
      where: { userId: user.id, id: { not: id } },
      _count: true,
      _max: { position: true },
    });
    if (others._count >= MAX_MODULES) return fail("Too many modules");
    const what = { kind, name, config, color };
    const module = await prisma.userModule.upsert({
      where: { userId_id: { userId: user.id, id } },
      create: { userId: user.id, id, position: (others._max.position ?? 0) + 1, ...what },
      update: what,
      select: shown,
    });
    return reply.send({ module });
  });

  app.delete("/me/modules/:id", { schema: { params: idParams } }, async (request, reply) => {
    const user = requireAuth(request, reply);
    if (!user) return;
    const { id } = request.params as { id: string };
    // Gone already, from another device, is fine too. The documents always stay.
    await prisma.userModule.deleteMany({ where: { userId: user.id, id, kind: { not: DOCS } } });
    return reply.status(204).send();
  });

  // The order, and the module Pelina opens with. Ids that are gone are passed over.
  app.put("/me/modules", { schema: { body: arrangeSchema } }, async (request, reply) => {
    const user = requireAuth(request, reply);
    if (!user) return;
    const { order, opensFirst } = request.body as { order: string[]; opensFirst: string };
    await prisma.$transaction([
      ...order.map((id, position) =>
        prisma.userModule.updateMany({ where: { userId: user.id, id }, data: { position } }),
      ),
      prisma.userModule.updateMany({ where: { userId: user.id, id: { not: opensFirst } }, data: { opensFirst: false } }),
      prisma.userModule.updateMany({ where: { userId: user.id, id: opensFirst }, data: { opensFirst: true } }),
    ]);
    return reply.status(204).send();
  });
}
