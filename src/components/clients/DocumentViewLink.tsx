import { validDriveUrl } from "@/lib/documentStatus";

export function DocumentViewLink({ url, name }: { url?: string; name: string }) {
  const href = url?.trim();
  if (!href || !validDriveUrl(href)) return null;

  return (
    <a className="button justify-self-start" href={href} target="_blank" rel="noopener noreferrer" aria-label={`View ${name}`}>
      View
    </a>
  );
}
