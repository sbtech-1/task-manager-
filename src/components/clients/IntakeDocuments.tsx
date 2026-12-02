import { useFieldArray, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { DocumentViewLink } from "./DocumentViewLink";
import type { ClientFormValues } from "./clientFormSchema";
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
            <div className="grid gap-2">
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
              <DocumentViewLink url={entry.driveUrl} name={documentLabel(doc.id, businessType)} />
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}

export function OtherDocumentFields({
  control,
  register,
  errors,
}: {
  control: Control<ClientFormValues>;
  register: UseFormRegister<ClientFormValues>;
  errors?: FieldErrors<ClientFormValues>["otherDocuments"];
}) {
  const { fields, append, remove } = useFieldArray({ control, name: "otherDocuments" });

  return (
    <fieldset className="grid gap-3 border-t border-line pt-3">
      <legend className="pr-2 text-sm font-semibold">Other documents</legend>
      {fields.map((field, index) => {
        const error = errors?.[index];
        return (
          <fieldset key={field.id} className="grid gap-3 rounded-lg border border-line p-3">
            <legend className="px-1 text-sm font-semibold">Other document {index + 1}</legend>
            <label>
              Document name
              <input {...register(`otherDocuments.${index}.name`)} maxLength={120} aria-invalid={!!error?.name} />
              {error?.name && <span role="alert" className="text-xs text-overdue">{error.name.message}</span>}
            </label>
            <label>
              Status
              <select {...register(`otherDocuments.${index}.status`)}>
                {documentStatuses.map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>
            <label>
              Google Drive link
              <input type="url" {...register(`otherDocuments.${index}.driveUrl`)} aria-invalid={!!error?.driveUrl} />
              {error?.driveUrl && <span role="alert" className="text-xs text-overdue">{error.driveUrl.message}</span>}
            </label>
            <Button className="justify-self-start" onClick={() => remove(index)}>Remove document</Button>
          </fieldset>
        );
      })}
      <Button className="justify-self-start" onClick={() => append({ name: "", status: "Requested", driveUrl: "" })}>
        Add other document
      </Button>
    </fieldset>
  );
}
