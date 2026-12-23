import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

/** A new account with its first workspace, so the person lands straight in the app. */
export function createUserWithWorkspace(data: {
  email: string;
  passwordHash: string;
  displayName?: string;
  googleSub?: string;
}) {
  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const user = await tx.user.create({
      data,
      select: { id: true, email: true, displayName: true },
    });
    const workspace = await tx.workspace.create({
      data: {
        name: "My Workspace",
        slug: `my-workspace-${user.id.slice(0, 8)}`,
        ownerId: user.id,
      },
    });
    await tx.workspaceMember.create({
      data: {
        workspaceId: workspace.id,
        userId: user.id,
        role: "WorkspaceOwner",
      },
    });
    return user;
  });
}
