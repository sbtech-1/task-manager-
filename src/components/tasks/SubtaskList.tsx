import type { Task } from "@/types";
export function SubtaskList({
  items,
  onToggle,
}: {
  items: Task["subtasks"];
  onToggle: (id: string) => void;
}) {
  return (
    <section>
      <h2>Subtasks</h2>
      {items.length ? (
        <ul className="mt-2 divide-y divide-line">
          {items.map((item) => (
            <li className="py-2" key={item.id}>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() => onToggle(item.id)}
                />
                <span className={item.done ? "text-muted line-through" : ""}>
                  {item.title}
                </span>
              </label>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted">No subtasks.</p>
      )}
    </section>
  );
}
