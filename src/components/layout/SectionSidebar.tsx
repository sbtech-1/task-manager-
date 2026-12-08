import Image from "next/image";
import sellersBuddyLogo from "../../../public/sellers-buddy-logo.webp";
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
    <aside className="h-full w-48 shrink-0 overflow-y-auto border-r border-line bg-paper px-3 py-4">
      <div className="mb-5 border-b border-line px-2 pb-4">
        <div className="mb-4 flex min-h-10 items-center rounded-lg bg-white px-2">
          <Image src={sellersBuddyLogo} alt="Sellers Buddy" sizes="150px" className="h-auto w-full max-w-[9rem]" />
        </div>
        <p className="text-sm font-semibold leading-snug text-ink">{sectionById(section).label}</p>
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
                    ? "bg-[#f6ebe4] text-[#693820]"
                    : "text-muted hover:bg-canvas hover:text-ink")
                }
              >
                <Icon className="shrink-0" size={20} />
                <span>{label}</span>
              </WorkspaceLink>
            );
          })}
        </nav>
      )}
    </aside>
  );
}
