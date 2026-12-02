import { useFieldArray, type Control, type UseFormRegister, type FieldErrors } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { categories, salesBands } from "@/lib/clientIntake";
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
export function BusinessIdentityFields({ register, errors }: Fields) {
  return (
    <div className="grid gap-4">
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
    <div className="grid gap-3">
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
