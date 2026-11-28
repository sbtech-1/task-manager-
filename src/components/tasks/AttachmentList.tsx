import { Paperclip } from "lucide-react";
import type { Task } from "@/types";
export function AttachmentList({ items }: { items: Task["attachments"] }) {
  return (
    <section>
      <h2>Attachments</h2>
      {items.length ? (
        <ul className="mt-2 grid gap-2">
          {items.map((item) => (
            <li key={item.url}>
              <a
                className="inline-flex items-center gap-2 text-sm underline"
                href={item.url}
                target="_blank"
                rel="noreferrer"
              >
                <Paperclip size={20} />
                {item.name}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="my-2 text-sm text-muted">No attachments.</p>
      )}
    </section>
  );
}
