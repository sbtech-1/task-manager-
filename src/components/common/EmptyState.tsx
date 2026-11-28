export function EmptyState({
  title = "Nothing to show",
  description,
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="grid justify-items-start gap-1 p-6 text-left text-muted">
      <p className="font-semibold text-ink">{title}</p>
      {description && <p className="text-sm">{description}</p>}
    </div>
  );
}
