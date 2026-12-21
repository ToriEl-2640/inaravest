import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { clientIp } from "@/lib/ratelimit";

type Client = Pick<typeof db, "auditLog">;

export async function audit(
  action: string,
  entityType: string,
  entityId: string,
  opts: { actorId?: string | null; metadata?: Prisma.InputJsonValue; client?: Client } = {},
) {
  let ip: string | undefined;
  try {
    ip = await clientIp();
  } catch {
    ip = undefined;
  }
  await (opts.client ?? db).auditLog.create({
    data: { action, entityType, entityId, actorId: opts.actorId ?? null, metadata: opts.metadata, ip },
  });
}
