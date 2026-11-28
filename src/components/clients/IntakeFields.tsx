import type { UseFormRegister, FieldErrors } from "react-hook-form";
import {
  categories,
  salesBands,
  documents,
  type DocumentId,
} from "@/lib/clientIntake";
import type { ClientFormValues } from "./clientFormSchema";

type Fields = {
  register: UseFormRegister<ClientFormValues>;
  errors: FieldErrors<ClientFormValues>;
};
function FieldError({ message }: { message?: string }) {
  return message ? (
    <span role="alert" className="text-xs text-overdue">
      {message}
    </span>
  ) : null;
}
export function BrandContactFields({ register, errors }: Fields) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label>
        Contact name *
        <input
          autoComplete="name"
          {...register("contactName")}
          required
          aria-invalid={!!errors.contactName}
        />
        <FieldError message={errors.contactName?.message} />
      </label>
      <label>
        Mobile number (WhatsApp) *
        <input
          type="tel"
          autoComplete="tel"
          {...register("mobile")}
          required
          aria-invalid={!!errors.mobile}
        />
        <FieldError message={errors.mobile?.message} />
      </label>
      <label>
        Email *
        <input
          type="email"
          autoComplete="email"
          {...register("email")}
          required
          aria-invalid={!!errors.email}
        />
        <FieldError message={errors.email?.message} />
      </label>
      <label>
        City
        <input autoComplete="address-level2" {...register("city")} />
        <FieldError message={errors.city?.message} />
      </label>
      <label>
        Main product category
        <select {...register("category")}>
          <option value="">Select category</option>
          {categories.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </label>
      <label>
        GST number
        <input
          maxLength={15}
          autoCapitalize="characters"
          {...register("gst")}
          aria-invalid={!!errors.gst}
        />
        <FieldError message={errors.gst?.message} />
      </label>
    </div>
  );
}
export function BusinessVolumeFields({ register, errors }: Fields) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label>
        Current monthly online sales
        <select {...register("monthlySales")}>
          <option value="">Select a range</option>
          {salesBands.map((band) => (
            <option key={band}>{band}</option>
          ))}
        </select>
      </label>
      <label>
        Approx. number of products
        <input
          inputMode="numeric"
          maxLength={9}
          {...register("productCount")}
          aria-invalid={!!errors.productCount}
        />
        <FieldError message={errors.productCount?.message} />
      </label>
    </div>
  );
}
export function DocumentReadiness({
  value,
  onChange,
}: {
  value: DocumentId[];
  onChange: (value: DocumentId[]) => void;
}) {
  return (
    <div className="grid gap-3">
      {documents.map((document) => {
        const ready = value.includes(document.id);
        return (
          <fieldset
            key={document.id}
            className="rounded-lg border border-line px-3 pb-3"
          >
            <legend className="px-1 text-sm font-semibold">
              {document.label}
            </legend>
            <p className="mb-2 text-xs text-muted">{document.hint}</p>
            <div className="flex flex-wrap gap-3">
              {[true, false].map((option) => (
                <label
                  key={String(option)}
                  className="flex items-center gap-1.5"
                >
                  <input
                    type="radio"
                    name={"intake-document-" + document.id}
                    checked={ready === option}
                    onChange={() =>
                      onChange(
                        option
                          ? [...value, document.id]
                          : value.filter((id) => id !== document.id),
                      )
                    }
                  />
                  {option ? "Ready" : "Will share later"}
                </label>
              ))}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
