"use client";
import { useState } from "react";
import { documents, type DocumentId } from "@/lib/clientIntake";
import {
  documentLabel,
  documentState,
  documentStatuses,
  pendingDocuments,
  validDriveUrl,
} from "@/lib/documentStatus";
import { useWorkspace } from "@/lib/workspace";
import { serverAccessEnabled } from "@/lib/serverAccess";
import { api } from "@/lib/api";
import type { Client } from "@/types";
import { DocumentViewLink } from "./DocumentViewLink";
import { Button } from "@/components/ui/Button";
function DocumentRow({ client, id }: { client: Client; id: DocumentId }) {
  const { run, user, pending, can } = useWorkspace();
  const [url, setUrl] = useState(client.documents?.[id]?.driveUrl ?? "");
  const [status, setStatus] = useState(documentState(client, id));
  const [error, setError] = useState("");
  const editable = !serverAccessEnabled || can("Onboarding:Edit");
  const label = documentLabel(id, client.intake?.businessType);
  return (
    <form
      className="grid items-end gap-2 border-t border-line py-3 sm:grid-cols-[1fr_1fr_auto]"
      onSubmit={(event) => {
        event.preventDefault();
        if (!editable) return;
        if (!validDriveUrl(url.trim())) {
          setError("Enter a Google Drive or Docs HTTPS link.");
          return;
        }
        setError("");
        run(() =>
          api.setClientDocument(
            client.id,
            id,
            { status, driveUrl: url.trim() || undefined },
            user.id,
          ),
        );
      }}
    >
      <label>
        {label}
        <select
          disabled={!editable || pending}
          value={status}
          onChange={(event) => {
            const value = documentStatuses.find(
              (item) => item === event.target.value,
            );
            if (value) setStatus(value);
          }}
        >
          {documentStatuses.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <label>
        Google Drive link
        <input
          type="url"
          disabled={!editable || pending}
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          aria-label={label + " Google Drive link"}
        />
      </label>
      <Button type="submit" disabled={pending || !editable}>
        Save
      </Button>
      <DocumentViewLink url={client.documents?.[id]?.driveUrl} name={label} />
      {error && (
        <p className="text-sm text-overdue" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
export function ClientDocuments({ client }: { client: Client }) {
  const [feedback, setFeedback] = useState("");
  const pending = pendingDocuments(client);
  return (
    <section className="dashboard-section mb-5 print:hidden">
      <h2>Documents</h2>
      <div className="my-3">
        <Button
          disabled={!pending.length}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(
                "Hi " +
                  (client.intake?.contactName || client.name) +
                  ", could you please share the following documents for your Sellers Buddy onboarding when convenient? " +
                  pending
                    .map((doc) =>
                      documentLabel(doc.id, client.intake?.businessType),
                    )
                    .join(", ") +
                  ". Thank you!",
              );
              setFeedback("Reminder copied.");
            } catch {
              setFeedback("Clipboard is unavailable.");
            }
          }}
        >
          Copy reminder message
        </Button>
        <p role="status" className="mt-1 text-sm text-muted">
          {feedback}
        </p>
      </div>
      {documents.map((doc) => (
        <DocumentRow client={client} id={doc.id} key={doc.id} />
      ))}
      {client.intake?.otherDocuments?.map((document, index) => (
        <div key={index} className="flex flex-wrap items-center gap-3 border-t border-line py-3">
          <span className="break-all">{document.name}</span>
          <span className="chip">{document.status}</span>
          <DocumentViewLink url={document.driveUrl} name={document.name} />
        </div>
      ))}
    </section>
  );
}
