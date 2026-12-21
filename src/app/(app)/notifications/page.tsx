import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { markAllNotificationsReadAction, markNotificationReadAction } from "@/app/actions/account";
import { EmptyState, PageHeader } from "@/components/ui/misc";
import { cn } from "@/lib/cn";

export const metadata = { title: "Notifications" };

export default async function Page() {
  const user = await requireUser();
  const items = await db.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 100 });
  const unread = items.filter((n) => !n.isRead).length;
  return (
    <>
      <PageHeader title="Notifications" subtitle={unread ? `${unread} unread` : "You are all caught up."}>
        {unread > 0 && (
          <form action={markAllNotificationsReadAction}>
            <button className="min-h-11 rounded-xl border border-forest-800/20 bg-white px-5 text-sm font-semibold text-forest-800 hover:bg-forest-50">Mark all as read</button>
          </form>
        )}
      </PageHeader>
      {items.length === 0 ? (
        <EmptyState title="No notifications yet" text="You will see new contributions, milestones and payment issues here." />
      ) : (
        <ul className="card divide-y divide-forest-900/5">
          {items.map((n) => (
            <li key={n.id} className={cn("flex items-start justify-between gap-4 p-4", !n.isRead && "bg-forest-50/60")}>
              <div>
                <p className="text-sm font-semibold">{!n.isRead && <span className="mr-2 inline-block h-2 w-2 rounded-full bg-gold-500" aria-label="Unread" />}{n.title}</p>
                <p className="mt-0.5 text-sm text-charcoal-600">{n.message}</p>
                <p className="mt-1 text-xs text-charcoal-400">{n.createdAt.toLocaleString("en-NG")}</p>
              </div>
              {!n.isRead && (
                <form action={markNotificationReadAction.bind(null, n.id)}>
                  <button className="min-h-11 shrink-0 rounded-lg px-3 text-xs font-semibold text-forest-700 hover:bg-forest-100">Mark read</button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
