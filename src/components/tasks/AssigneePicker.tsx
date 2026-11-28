import type { User } from "@/types";
export function AssigneePicker({
  users,
  value,
  onChange,
}: {
  users: User[];
  value: string[];
  onChange: (ids: string[]) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">Assigned to</legend>
      <div className="flex flex-wrap gap-2">
        {users.map((user) => (
          <label
            key={user.id}
            className="chip flex cursor-pointer items-center gap-1.5 font-normal"
          >
            <input
              type="checkbox"
              checked={value.includes(user.id)}
              onChange={(event) =>
                onChange(
                  event.target.checked
                    ? [...value, user.id]
                    : value.filter((id) => id !== user.id),
                )
              }
            />
            {user.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
