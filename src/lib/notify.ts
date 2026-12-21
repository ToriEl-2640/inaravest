import "server-only";
import type { Prisma } from "@prisma/client";

export type NotificationType =
  | "CONTRIBUTION_RECEIVED"
  | "MILESTONE_REACHED"
  | "GOAL_COMPLETED"
  | "PAYMENT_FAILED";

type Payload = { type: NotificationType; title: string; message: string };

// Channel registry. In-app is live. Email and WhatsApp are placeholders that
// log only, so providers can be added without touching business logic.
const externalChannels: { name: string; send: (userId: string, p: Payload) => Promise<void> }[] = [
  { name: "email", send: async (userId, p) => console.log(`[notify:email:not-sent] user=${userId} ${p.title}`) },
  { name: "whatsapp", send: async (userId, p) => console.log(`[notify:whatsapp:not-sent] user=${userId} ${p.title}`) },
];

export function createInAppNotification(tx: Prisma.TransactionClient, userId: string, p: Payload) {
  return tx.notification.create({ data: { userId, type: p.type, title: p.title, message: p.message } });
}

// Call after the DB transaction commits.
export async function dispatchExternal(userId: string, payloads: Payload[]) {
  for (const p of payloads) {
    for (const c of externalChannels) {
      try {
        await c.send(userId, p);
      } catch (e) {
        console.error(`[notify:${c.name}] failed`, e);
      }
    }
  }
}
