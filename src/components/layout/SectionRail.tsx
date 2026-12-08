import { Layers3 } from "lucide-react";
import { sections, type Section } from "@/lib/sections";
import { WorkspaceLink } from "./WorkspaceLink";
export function SectionRail({
  current,
  visibleSections,
  onNavigate,
}: {
  current: Section;
  visibleSections: Section[];
  onNavigate: (id: Section) => void;
}) {
  return (
    <aside className="h-full w-[4.75rem] shrink-0 overflow-auto bg-[#142039] px-1.5 py-4 text-nav">
      <div
        className="mx-auto mb-5 grid size-10 place-items-center rounded-xl bg-white/10 text-[#f0ac89]"
        aria-label="Sellers Buddy"
      >
        <Layers3 size={20} />
      </div>
      <nav aria-label="Sections" className="grid gap-1">
        {sections
          .filter(item => visibleSections.includes(item.id))
          .map(({ id, label, href, icon: Icon }) => {
            const active = current === id;
            const style =
              "relative flex min-h-14 w-full flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-center text-[10px] font-semibold leading-tight " +
              (active
                ? "bg-white/15 text-paper before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:bg-accent"
                : "hover:bg-paper/10 hover:text-paper");
            const content = (
              <>
                <Icon size={20} aria-hidden="true" />
                <span>{label}</span>
                {!href && (
                  <span className="text-[9px] font-normal">Coming soon</span>
                )}
              </>
            );
            return href ? (
              <WorkspaceLink
                key={id}
                href={href}
                active={active}
                className={style}
                onNavigate={() => onNavigate(id)}
              >
                {content}
              </WorkspaceLink>
            ) : (
              <button
                key={id}
                disabled
                className={style + " opacity-60"}
                title="Coming soon"
              >
                {content}
              </button>
            );
          })}
      </nav>
    </aside>
  );
}
