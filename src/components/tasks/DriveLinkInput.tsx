"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
export function DriveLinkInput({
  value,
  onSave,
}: {
  value: string;
  onSave: (value: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState("");
  return (
    <form
      className="mt-3"
      onSubmit={(event) => {
        event.preventDefault();
        const url = draft.trim();
        if (url && !/^https:\/\/(drive|docs)\.google\.com\//i.test(url)) {
          setError("Enter a Google Drive or Google Docs link.");
          return;
        }
        setError("");
        if (url !== value) onSave(url);
      }}
    >
      <label>
        Google Drive link
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          type="url"
          placeholder="https://drive.google.com/…"
        />
      </label>
      {error && (
        <p role="alert" className="mt-2 text-sm text-overdue">
          {error}
        </p>
      )}
      <div className="mt-2 flex items-center gap-3">
        <Button type="submit">Save link</Button>
        {value && (
          <a
            className="text-sm underline"
            href={value}
            target="_blank"
            rel="noreferrer"
          >
            Open Drive link
          </a>
        )}
      </div>
    </form>
  );
}
