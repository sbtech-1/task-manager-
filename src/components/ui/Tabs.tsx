"use client";
import { useId, type ReactNode } from "react";
export function Tabs<T extends string>({
  items,
  value,
  onChange,
  children,
  label,
  appearance = "line",
}: {
  items: { id: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
  children: ReactNode;
  label: string;
  appearance?: "line" | "segmented";
}) {
  const id = useId();
  return (
    <>
      <div
        role="tablist"
        aria-label={label}
        className={appearance === "segmented" ? "flex gap-1 overflow-auto border-b border-line bg-canvas/60 p-2.5" : "mb-5 flex gap-1 overflow-auto border-b border-line"}
      >
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={id + item.id}
            aria-controls={id + "panel"}
            aria-selected={value === item.id}
            tabIndex={value === item.id ? 0 : -1}
            className={appearance === "segmented"
              ? `flex min-h-10 shrink-0 items-center gap-2 rounded-lg border px-3 text-sm font-semibold ${value === item.id ? "border-line bg-paper text-ink shadow-sm" : "border-transparent text-muted hover:bg-paper hover:text-ink"}`
              : `flex shrink-0 items-center gap-2 border-b-2 px-3 py-2 text-sm font-semibold ${value === item.id ? "border-sidebar text-ink" : "border-transparent text-muted hover:text-ink"}`}
            onClick={() => onChange(item.id)}
            onKeyDown={(event) => {
              const direction =
                event.key === "ArrowLeft"
                  ? -1
                  : event.key === "ArrowRight"
                    ? 1
                    : 0;
              const next =
                event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? items.length - 1
                    : direction
                      ? (index + direction + items.length) % items.length
                      : -1;
              if (next >= 0) {
                event.preventDefault();
                onChange(items[next].id);
                document.getElementById(id + items[next].id)?.focus();
              }
            }}
          >
            {item.label}
            {item.count !== undefined && (
              <span className="chip">{item.count}</span>
            )}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        tabIndex={0}
        id={id + "panel"}
        aria-labelledby={id + value}
      >
        {children}
      </div>
    </>
  );
}
