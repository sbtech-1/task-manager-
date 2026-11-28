import { navigation, sectionById, type Section } from "@/lib/sections";
import { WorkspaceLink } from "./WorkspaceLink";
export function SectionSidebar({
  section,
  path,
  onClose,
}: {
  section: Section;
  path: string;
  onClose: () => void;
}) {
  const items = navigation(section);
  return (
    <aside className="h-full w-52 shrink-0 border-r border-line bg-paper px-3 py-5">
      <div className="mb-7 px-2">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted">
          Sellers Buddy
        </p>
        <p className="mt-1 text-base font-bold">{sectionById(section).label}</p>
      </div>
      {items.length > 0 && (
        <nav
          aria-label={sectionById(section).label + " navigation"}
          className="grid gap-1"
        >
          {items.map(({ href, label, icon: Icon }) => {
            const active =
              path === href ||
              (href === "/service/onboarding" && path.startsWith("/clients/"));
            return (
              <WorkspaceLink
                key={href}
                href={href}
                label={label}
                active={active}
                duplicateControl
                onNavigate={onClose}
                className={
                  "flex min-w-0 flex-1 items-center gap-2 rounded-md p-2 text-xs font-semibold " +
                  (active
                    ? "bg-soft text-ink"
                    : "text-muted hover:bg-canvas hover:text-ink")
                }
              >
                <Icon className="shrink-0" size={21} />
                <span>{label}</span>
              </WorkspaceLink>
            );
          })}
        </nav>
      )}
    </aside>
  );
}
