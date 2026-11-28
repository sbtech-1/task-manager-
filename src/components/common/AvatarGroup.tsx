import type { User } from "@/types";
import { Avatar } from "./Avatar";
export function AvatarGroup({ ids, users }: { ids: string[]; users: User[] }) {
  return (
    <div className="flex items-center -space-x-1">
      {ids.length ? (
        ids.map((id) => (
          <Avatar key={id} user={users.find((user) => user.id === id)} />
        ))
      ) : (
        <span className="text-muted">Unassigned</span>
      )}
    </div>
  );
}
