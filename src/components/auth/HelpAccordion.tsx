"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown, Folder, Key, LayoutGrid, Lock } from "lucide-react";

const icons = { key: Key, lock: Lock, layout: LayoutGrid, folder: Folder };
type HelpItem = { question: string; description: string; icon: keyof typeof icons; answer: ReactNode };

export function HelpAccordion({ title, items }: { title: string; items: HelpItem[] }) {
  const groupId = useId();
  const [openItem, setOpenItem] = useState<number | null>(null);
  return (
    <section className="help-group" aria-label={title}>
      {items.map(({ question, description, icon, answer }, index) => {
        const Icon = icons[icon];
        const open = openItem === index;
        const answerId = `${groupId}-answer-${index}`;
        return (
          <div className="help-item" key={question}>
            <button type="button" className="help-question" aria-expanded={open} aria-controls={answerId}
              onClick={() => setOpenItem(open ? null : index)}
              onKeyDown={event => {
                if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
                const content = event.currentTarget.closest(".help-content");
                if (!content) return;
                const rows = Array.from(content.querySelectorAll<HTMLButtonElement>(".help-question"));
                const rowIndex = rows.indexOf(event.currentTarget);
                const offset = event.key === "ArrowDown" ? 1 : -1;
                event.preventDefault();
                rows[(rowIndex + offset + rows.length) % rows.length]?.focus();
              }}>
              <span className="help-question-icon"><Icon size={16} aria-hidden="true" /></span>
              <span className="help-question-text"><strong>{question}</strong><small>{description}</small></span>
              <ChevronDown className="help-chevron" size={16} aria-hidden="true" />
            </button>
            <div className="help-panel" id={answerId} data-open={open} inert={!open}>
              <div className="help-panel-clip"><div className="help-answer">{answer}</div></div>
            </div>
          </div>
        );
      })}
    </section>
  );
}
