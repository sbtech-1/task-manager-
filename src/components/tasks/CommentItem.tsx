import type { Comment, User } from "@/types";
import { Avatar } from "@/components/common/Avatar";
import { displayDate } from "@/lib/dates";
export function CommentItem({
  comment,
  author,
  users,
}: {
  comment: Comment;
  author?: User;
  users: User[];
}) {
  const names = users
    .filter((user) => comment.mentions.includes(user.id))
    .map((user) => "@" + user.name);
  return (
    <li className="flex gap-3 py-3 text-sm">
      <Avatar user={author} />
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-2">
          <strong>{author?.name ?? "Workspace user"}</strong>
          <time dateTime={comment.at} className="text-xs text-muted">
            {displayDate(comment.at, "MMM d · h:mm a")}
          </time>
        </div>
        <p className="mt-1 whitespace-pre-wrap break-words">{comment.text}</p>
        {names.length > 0 && (
          <p className="mt-1 text-xs font-semibold text-muted">
            Mentions {names.join(", ")}
          </p>
        )}
      </div>
    </li>
  );
}
