import { documents } from "@/lib/clientIntake";
import {
  documentLabel,
  documentStatuses,
  validDriveUrl,
  type BusinessType,
  type ClientDocuments,
} from "@/lib/documentStatus";
export function IntakeDocuments({
  value,
  onChange,
  businessType,
}: {
  value: ClientDocuments;
  onChange: (value: ClientDocuments) => void;
  businessType?: BusinessType;
}) {
  return (
    <div className="grid gap-3">
      {documents.map((doc) => {
        const entry = value[doc.id] ?? { status: "Requested" as const };
        return (
          <fieldset
            key={doc.id}
            className="min-w-0 rounded-lg border border-line px-3 pb-3"
          >
            <legend className="px-1 text-sm font-semibold">
              {documentLabel(doc.id, businessType)}
            </legend>
            <p className="mb-2 text-xs text-muted">{doc.hint}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              <label>
                Status
                <select
                  value={entry.status}
                  onChange={(event) => {
                    const status = documentStatuses.find(
                      (item) => item === event.target.value,
                    );
                    if (status)
                      onChange({ ...value, [doc.id]: { ...entry, status } });
                  }}
                >
                  {documentStatuses.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </label>
              <label>
                Google Drive link
                <input
                  className="min-w-0"
                  type="url"
                  value={entry.driveUrl ?? ""}
                  aria-invalid={!validDriveUrl((entry.driveUrl ?? "").trim())}
                  onChange={(event) =>
                    onChange({
                      ...value,
                      [doc.id]: { ...entry, driveUrl: event.target.value },
                    })
                  }
                />
                {!validDriveUrl((entry.driveUrl ?? "").trim()) && (
                  <span className="text-xs text-overdue">
                    Enter a Google Drive or Docs HTTPS link.
                  </span>
                )}
              </label>
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
