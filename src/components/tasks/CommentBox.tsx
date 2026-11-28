"use client";
import { useRef, useState } from "react";
import type { User } from "@/types";
import { Button } from "@/components/ui/Button";
export function CommentBox({
  users,
  pending,
  onPost,
}: {
  users: User[];
  pending: boolean;
  onPost: (text: string, mentions: string[], onSaved: () => void) => void;
}) {
  const [text, setText] = useState("");
  const [cursor, setCursor] = useState(0);
  const input = useRef<HTMLTextAreaElement>(null);
  const match = text.slice(0, cursor).match(/(?:^|\s)@([\w .-]*)$/);
  const options = match
    ? users
        .filter(
          (user) =>
            user.name.toLowerCase().includes(match[1].toLowerCase()) &&
            "@" + user.name !== match[0].trim(),
        )
        .slice(0, 5)
    : [];
  return (
    <form
      className="mt-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!text.trim()) return;
        const mentions = users
          .filter((user) =>
            text.toLowerCase().includes(("@" + user.name).toLowerCase()),
          )
          .map((user) => user.id);
        onPost(text.trim(), mentions, () => {
          setText("");
          setCursor(0);
        });
      }}
    >
      <label>
        Add a comment
        <textarea
          ref={input}
          rows={3}
          value={text}
          placeholder="Write a comment. Type @ to mention someone."
          onChange={(event) => {
            setText(event.target.value);
            setCursor(event.target.selectionStart);
          }}
          onSelect={(event) => setCursor(event.currentTarget.selectionStart)}
        />
      </label>
      {options.length > 0 && (
        <div className="surface mt-1 grid p-1" aria-label="Mention suggestions">
          {options.map((user) => (
            <button
              key={user.id}
              type="button"
              className="rounded-md px-3 py-2 text-left text-sm hover:bg-canvas"
              onClick={() => {
                const start = cursor - (match?.[1].length ?? 0) - 1;
                const inserted = "@" + user.name + " ";
                setText(text.slice(0, start) + inserted + text.slice(cursor));
                setCursor(start + inserted.length);
                requestAnimationFrame(() => {
                  input.current?.focus();
                  input.current?.setSelectionRange(
                    start + inserted.length,
                    start + inserted.length,
                  );
                });
              }}
            >
              {user.name}
            </button>
          ))}
        </div>
      )}
      <Button
        className="primary mt-2"
        type="submit"
        disabled={pending || !text.trim()}
      >
        Post comment
      </Button>
    </form>
  );
}
