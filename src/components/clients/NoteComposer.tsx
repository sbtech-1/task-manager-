"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";
import { useWorkspace } from "@/lib/workspace";
export function NoteComposer({ clientId }: { clientId: string }) {
  const { data, user, run, pending } = useWorkspace();
  const [text, setText] = useState("");
  const token = text.match(/(?:^|\s)@([\w.-]*)$/);
  const users = data.users.filter((item) => item.status === "Active");
  const suggestions = token
    ? users
        .filter((item) =>
          item.name.toLowerCase().includes(token[1].toLowerCase()),
        )
        .slice(0, 5)
    : [];
  return (
    <form
      className="space-y-2"
      onSubmit={(event) => {
        event.preventDefault();
        const mentions = users
          .filter((item) =>
            text.toLowerCase().includes("@" + item.name.toLowerCase()),
          )
          .map((item) => item.id);
        run(
          () => api.addClientNote(clientId, user.id, text, mentions),
          () => setText(""),
        );
      }}
    >
      <label>
        Add a note
        <textarea
          rows={3}
          maxLength={2000}
          placeholder="Type @ to mention someone"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
      </label>
      {suggestions.length > 0 && (
        <div className="flex flex-wrap gap-2" aria-label="Mention suggestions">
          {suggestions.map((item) => (
            <Button
              key={item.id}
              onClick={() =>
                setText(
                  text.slice(0, text.length - (token?.[1].length ?? 0) - 1) +
                    "@" +
                    item.name +
                    " ",
                )
              }
            >
              {item.name}
            </Button>
          ))}
        </div>
      )}
      <Button
        className="primary"
        type="submit"
        disabled={pending || !text.trim()}
      >
        Add note
      </Button>
    </form>
  );
}
