export function ChoiceChips<T extends string>({
  label,
  options,
  value,
  onChange,
  error,
}: {
  label: string;
  options: readonly T[];
  value: T[];
  onChange: (value: T[]) => void;
  error?: string;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((item) => (
          <label
            className={
              "flex min-h-10 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm " +
              (value.includes(item)
                ? "border-secondary bg-soft text-ink"
                : "border-line bg-paper text-muted hover:bg-canvas")
            }
            key={item}
          >
            <input
              className="accent-accent"
              type="checkbox"
              checked={value.includes(item)}
              onChange={(event) =>
                onChange(
                  event.target.checked
                    ? [...value, item]
                    : value.filter((option) => option !== item),
                )
              }
            />
            {item}
          </label>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-overdue">
          {error}
        </p>
      )}
    </fieldset>
  );
}
