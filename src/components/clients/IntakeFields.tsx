import { useFieldArray, type Control, type UseFormRegister, type FieldErrors } from "react-hook-form";
import { Button } from "@/components/ui/Button";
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
const contactFields = [
  { key: "contactName", label: "Contact person", required: true, type: "text", autoComplete: "name" },
  { key: "designation", label: "Designation", required: false, type: "text", autoComplete: "organization-title" },
  { key: "mobile", label: "Mobile number", required: false, type: "tel", autoComplete: "tel" },
  { key: "whatsapp", label: "WhatsApp", required: true, type: "tel", autoComplete: "off" },
  { key: "email", label: "Email", required: true, type: "email", autoComplete: "email" },
] as const;

function ContactFields({ register, errors, index }: Fields & { index?: number }) {
  const contactErrors = index === undefined ? errors : errors.additionalContacts?.[index];
  return contactFields.map(({ key,label,required,type,autoComplete }) => {
    const field = index === undefined ? key : `additionalContacts.${index}.${key}` as const;
    const message = contactErrors?.[key]?.message;
    return <label key={key}>{label}{required ? " *" : ""}
      <input {...register(field)} type={type} autoComplete={autoComplete} required={required} aria-invalid={!!message}/>
      <FieldError message={message}/>
    </label>;
  });
}

export function BrandContactFields({ register, errors, control }: Fields & { control: Control<ClientFormValues> }) {
  const { fields, append, remove } = useFieldArray({ control, name:"additionalContacts" });
  return (
    <div className="grid gap-4">
      <fieldset className="grid gap-4 border-t border-line pt-3">
        <legend className="pr-2 text-sm font-semibold">Contact details</legend>
        <ContactFields register={register} errors={errors}/>
        {fields.map((contact,index) => <fieldset key={contact.id} className="grid gap-4 rounded-md border border-line p-3">
          <legend className="px-1 text-sm font-semibold">Additional contact {index+1}</legend>
          <ContactFields register={register} errors={errors} index={index}/>
          <Button className="button-ghost justify-self-start" onClick={() => remove(index)}>Remove contact {index+1}</Button>
        </fieldset>)}
        <Button className="justify-self-start" onClick={() => append({contactName:"",designation:"",mobile:"",whatsapp:"",email:""})}>Add another contact</Button>
      </fieldset>
      <label>
        City
        <input autoComplete="address-level2" {...register("city")} />
        <FieldError message={errors.city?.message} />
      </label>
      <label>
        Address
        <textarea autoComplete="street-address" rows={2} maxLength={500} {...register("address")} />
        <FieldError message={errors.address?.message} />
      </label>
    </div>
  );
}
const turnoverFields = [
  ["totalTurnover", "Total"],
  ["marketplaceTurnover", "Online / Marketplaces"],
  ["d2cTurnover", "D2C"],
  ["offlineTurnover", "Offline"],
] as const;

export function BusinessDetailsFields({ register, errors, control }: Fields & { control: Control<ClientFormValues> }) {
  const { fields, append, remove } = useFieldArray({ control, name: "brandNames" });
  return (
    <div className="grid gap-5">
      <label>
        Company name *
        <input {...register("name")} autoComplete="organization" maxLength={120} required aria-invalid={!!errors.name} />
        <FieldError message={errors.name?.message} />
      </label>
      <fieldset className="grid gap-3 border-t border-line pt-3">
        <legend className="pr-2 text-sm font-semibold">Brand names</legend>
        {fields.map((brand, index) => (
          <div key={brand.id} className="flex items-end gap-2">
            <label className="min-w-0 flex-1">
              Brand name {index + 1}
              <input {...register(`brandNames.${index}.name`)} maxLength={120} aria-invalid={!!errors.brandNames?.[index]?.name} />
              <FieldError message={errors.brandNames?.[index]?.name?.message} />
            </label>
            {index > 0 && (
              <Button onClick={() => remove(index)} aria-label={`Remove brand name ${index + 1}`}>Remove</Button>
            )}
          </div>
        ))}
        <Button className="justify-self-start" disabled={fields.length >= 10} onClick={() => append({ name: "" })}>
          Add another brand
        </Button>
      </fieldset>
      <label>
        Sales channel
        <input {...register("salesChannel")} maxLength={120} aria-invalid={!!errors.salesChannel} />
        <FieldError message={errors.salesChannel?.message} />
      </label>
      <fieldset className="grid gap-3 border-t border-line pt-3 sm:grid-cols-2">
        <legend className="pr-2 text-sm font-semibold">Current turnover</legend>
        {turnoverFields.map(([field, label]) => (
          <label key={field}>
            {label}
            <input {...register(field)} maxLength={60} aria-invalid={!!errors[field]} />
            <FieldError message={errors[field]?.message} />
          </label>
        ))}
      </fieldset>
    </div>
  );
}
