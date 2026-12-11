"use client";
import { Bell, CheckCheck, ArrowUpRight } from "lucide-react";
import { useWorkspace } from "@/lib/workspace";
import { sectionNotifications } from "@/lib/sectionData";
import { sectionById, type OperatingSection } from "@/lib/sections";
import { api } from "@/lib/api";
import { displayDate } from "@/lib/dates";
import { PageHeader } from "@/components/layout/PageHeader";
import { WorkspaceLink } from "@/components/layout/WorkspaceLink";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { InboxPage } from "@/components/inbox/InboxPage";
import { serverAccessEnabled } from "@/lib/serverAccess";
import { useServiceHandoffs } from "./ServiceOverview";
export function SectionInbox({ section }: { section: OperatingSection }) {
  return serverAccessEnabled && section === "service" ? <ServiceInbox /> : <PreviewSectionInbox section={section} />;
}
function ServiceInbox() {
  const handoffs = useServiceHandoffs();
  return <>
    {!!handoffs.data?.length && <section className="surface mb-4 p-4">
      <h2>Assigned Sales handoffs</h2>
      <ul className="divide-y divide-line">{handoffs.data.map(item => <li key={item.id} className="py-2">
        <WorkspaceLink href="/service/onboarding" className="font-medium underline">{item.company || item.name}</WorkspaceLink>
      </li>)}</ul>
    </section>}
    <InboxPage />
  </>;
}

function PreviewSectionInbox({ section }: { section: OperatingSection }) {
  const { data, user, run, pending } = useWorkspace();
  const items = sectionNotifications(data, section, user.id);
  const unread = items.filter((item) => !item.read);
  const mark = (ids: string[]) => run(() => api.markSectionRead(user.id, ids));
  return (
    <>
      <PageHeader
        title="Inbox"
        description={
          sectionById(section).label + " notifications for " + user.name
        }
      >
        <Button
          disabled={!unread.length || pending}
          onClick={() => mark(unread.map((item) => item.id))}
        >
          <CheckCheck size={16} /> Mark all read
        </Button>
      </PageHeader>
      <section className="min-w-0 border-y border-line bg-paper">
        <div className="flex items-center justify-between gap-2 border-b border-line p-4">
          <h2>Notifications</h2>
          <span className="chip">{unread.length} unread</span>
        </div>
        {items.length ? (
          <ul className="divide-y divide-line">
            {items.map((item) => (
              <li
                className={
                  "flex flex-wrap items-center gap-3 p-4 " +
                  (item.read ? "" : "bg-soft/40")
                }
                key={item.id}
              >
                <span className="text-muted">
                  <Bell size={16} />
                </span>
                <div className="min-w-32 flex-1">
                  <p className="text-xs text-muted">
                    {item.title}
                    {!item.read ? ", unread" : ""}
                  </p>
                  <WorkspaceLink
                    className="inline-flex items-center gap-1 text-sm font-semibold hover:underline"
                    href={item.href}
                    label={"clientId" in item ? item.subject : undefined}
                    onNavigate={() => {
                      if (!item.read) mark([item.id]);
                    }}
                  >
                    {item.subject}
                    <ArrowUpRight size={16} />
                  </WorkspaceLink>
                </div>
                <time className="text-xs text-muted" dateTime={item.at}>
                  {displayDate(item.at, "MMM d · h:mm a")}
                </time>
                {!item.read && (
                  <Button
                    disabled={pending}
                    onClick={() => mark([item.id])}
                    aria-label={"Mark " + item.subject + " as read"}
                  >
                    Mark read
                  </Button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="No notifications yet"
            description="Updates for this section will appear here."
          />
        )}
      </section>
    </>
  );
}
