"use client";
import { useEffect, useRef, useState } from "react";
import { onboardingDraftStorage } from "@/lib/onboardingWindow";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/Button";
import { useWorkspace } from "@/lib/workspace";
import { api } from "@/lib/api";
import {
  bundleEndDate,
  bundleServices,
  marketplaces,
  repeatOptions,
  validityOptions,
} from "@/lib/onboarding";
import { ChoiceChips } from "./ChoiceChips";
import { IntakeDocuments } from "./IntakeDocuments";
import { businessTypes } from "@/lib/documentStatus";
import { documents } from "@/lib/clientIntake";
import { BrandContactFields, BusinessVolumeFields, BusinessIdentityFields } from "./IntakeFields";
import { ClientReview, ServiceRun } from "./ClientReview";
import {
  clientFormSchema,
  clientFormSteps,
  type ClientFormValues,
} from "./clientFormSchema";
const months = { "1": 1, "3": 3, "6": 6, "12": 12 } as const;
const descriptions = [
  "Enter the primary contact and add another contact if needed.",
  "Enter the business details, marketplace plans and service bundle.",
  "Record document status and optional Google Drive links.",
  "Review the onboarding record and confirm the details.",
];
export function ClientForm({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: () => void;
}) {
  const { data, user, run, pending, error } = useWorkspace();
  const [draft] = useState<{
    step: number;
    values: Partial<ClientFormValues>;
  } | null>(() => {
    try {
      return JSON.parse(
        onboardingDraftStorage().getItem("sb-client-intake-draft") ?? "null",
      );
    } catch {
      return null;
    }
  });
  const [step, setStep] = useState(Math.min(3, Math.max(0, draft?.step ?? 0)));
  const [draftMessage, setDraftMessage] = useState("");
  const stepHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const dialog = stepHeading.current?.closest('[role="dialog"]');
    if (dialog instanceof HTMLElement) dialog.scrollTop = 0;
  }, [step]);
  const {
    register,
    control,
    trigger,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ClientFormValues>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: {
      name: "",
      accountManagerId: "",
      onboardingDate: "",
      marketplaces: [],
      reminderDate: "",
      reminderNote: "",
      repeat: "Does not repeat",
      services: [],
      startDate: "",
      validity: "3",
      contactName: "",
      mobile: "",
      whatsapp: draft?.values.mobile ?? "",
      designation: "",
      address: "",
      additionalContacts: [],
      email: "",
      city: "",
      category: "",
      gst: "",
      sellsOn: [],
      monthlySales: "",
      productCount: "",
      documentsReady: [],
      notes: "",
      confirmed: false,
      businessType: "",
      documentDetails: {},
      ...draft?.values,
    },
  });
  const values = watch();
  const managers = data.users.filter((user) => user.status === "Active");
  const last = step === clientFormSteps.length - 1;
  const errorFor = (key: keyof ClientFormValues) =>
    errors[key]?.message ? (
      <span role="alert" className="text-xs text-overdue">
        {errors[key]?.message}
      </span>
    ) : null;
  const save = (values: ClientFormValues) =>
    run(
      () =>
        api.createClient(
          {
            name: values.name,
            documents: values.documentDetails,
            accountManagerId: values.accountManagerId,
            marketplaces: [
              ...new Set([...values.sellsOn, ...values.marketplaces]),
            ],
            intake: {
              businessType: values.businessType || undefined,
              contactName: values.contactName,
              mobile: values.mobile,
              whatsapp: values.whatsapp,
              designation: values.designation,
              address: values.address,
              additionalContacts: values.additionalContacts,
              email: values.email,
              city: values.city,
              category: values.category,
              gst: values.gst,
              sellsOn: values.sellsOn,
              growOn: values.marketplaces,
              monthlySales: values.monthlySales,
              productCount: values.productCount,
              documentsReady: documents
                .filter(
                  (doc) =>
                    !!values.documentDetails[doc.id] &&
                    values.documentDetails[doc.id]?.status !== "Requested",
                )
                .map((doc) => doc.id),
              notes: values.notes,
              confirmedAt: new Date().toISOString(),
            },
            onboardingDate: values.onboardingDate,
            reminder: values.reminderDate
              ? {
                  date: values.reminderDate,
                  note: values.reminderNote,
                  repeat: values.repeat,
                }
              : null,
            bundle: values.services.length
              ? {
                  services: values.services,
                  startDate: values.startDate,
                  validityMonths: months[values.validity],
                  endDate: bundleEndDate(
                    values.startDate,
                    months[values.validity],
                  ),
                }
              : null,
          },
          user.id,
        ),
      () => {
        try {
          onboardingDraftStorage().removeItem("sb-client-intake-draft");
        } catch {}
        onSaved();
      },
    );
  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        if (last) void handleSubmit(save)();
        else
          void trigger(clientFormSteps[step].fields).then((valid) => {
            if (valid) setStep(step + 1);
          });
      }}
    >
      <div className="space-y-2">
        <h3 ref={stepHeading} className="text-sm font-semibold" aria-live="polite">
          Step {step + 1} of {clientFormSteps.length}:{" "}
          {clientFormSteps[step].title}
        </h3>
        <div
          className="h-1 overflow-hidden rounded bg-soft"
          role="progressbar"
          aria-label="Onboarding form progress"
          aria-valuenow={step + 1}
          aria-valuemin={0}
          aria-valuemax={clientFormSteps.length}
        >
          <div
            className="h-full bg-secondary transition-[width] duration-150 ease-out"
            style={{ width: ((step + 1) / clientFormSteps.length) * 100 + "%" }}
          />
        </div>
        <p className="max-w-prose text-sm text-muted">{descriptions[step]}</p>
      </div>
      {step === 0 && <BrandContactFields register={register} errors={errors} control={control} />}
      {step === 1 && (
        <div className="grid gap-5">
          <label>
            Brand or business name *
            <input
              maxLength={120}
              {...register("name")}
              aria-required="true"
              aria-invalid={!!errors.name}
            />
            {errorFor("name")}
          </label>
          <label>
            Business type
            <select {...register("businessType")}>
              <option value="">Select business type</option>
              {businessTypes.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </label>
          <label>
            Account Manager *
            <select
              {...register("accountManagerId")}
              aria-required="true"
              aria-invalid={!!errors.accountManagerId}
            >
              <option value="">Select an account manager</option>
              {managers.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
            {errorFor("accountManagerId")}
          </label>
          <label>
            Onboarding Date *
            <input
              type="date"
              {...register("onboardingDate")}
              aria-required="true"
              aria-invalid={!!errors.onboardingDate}
            />
            {errorFor("onboardingDate")}
          </label>
          <BusinessIdentityFields register={register} errors={errors} />
          <Controller
            control={control}
            name="sellsOn"
            render={({ field }) => (
              <ChoiceChips
                label="Sells on today"
                options={marketplaces}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
          <Controller
            control={control}
            name="marketplaces"
            render={({ field }) => (
              <ChoiceChips
                label="Wants to grow on *"
                options={marketplaces}
                value={field.value}
                onChange={field.onChange}
                error={errors.marketplaces?.message}
              />
            )}
          />
          <BusinessVolumeFields register={register} errors={errors} />
          <Controller
            control={control}
            name="services"
            render={({ field }) => (
              <ChoiceChips
                label="Bundle services *"
                options={bundleServices}
                value={field.value}
                onChange={field.onChange}
                error={errors.services?.message}
              />
            )}
          />
          <div className="grid gap-3">
            <label>
              Bundle start date
              <input type="date" {...register("startDate")} />
              {errorFor("startDate")}
            </label>
            <label>
              Validity
              <select {...register("validity")}>
                {validityOptions.map((item) => (
                  <option key={item} value={item}>
                    {item} {item === "1" ? "month" : "months"}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {values.startDate && values.services.length > 0 && (
            <ServiceRun
              start={values.startDate}
              end={bundleEndDate(values.startDate, months[values.validity])}
            />
          )}
          <fieldset className="grid gap-3 border-t border-line pt-3">
            <legend className="pr-2 text-sm font-semibold">Reminder</legend>
            <div className="grid gap-3">
              <label>
                Reminder date
                <input type="date" {...register("reminderDate")} />
                {errorFor("reminderDate")}
              </label>
              <label>
                Repeat
                <select {...register("repeat")}>
                  {repeatOptions.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Reminder note
              <textarea
                maxLength={500}
                rows={2}
                {...register("reminderNote")}
              />
              {errorFor("reminderNote")}
            </label>
          </fieldset>
        </div>
      )}
      {step === 2 && (
        <Controller
          control={control}
          name="documentDetails"
          render={({ field }) => (
            <IntakeDocuments
              value={field.value}
              onChange={field.onChange}
              businessType={values.businessType || undefined}
            />
          )}
        />
      )}
      {last && (
        <>
          <ClientReview
            values={values}
            manager={
              managers.find((user) => user.id === values.accountManagerId)?.name
            }
          />
          <label>
            Anything else we should know?
            <textarea rows={3} maxLength={1000} {...register("notes")} />
            {errorFor("notes")}
          </label>
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              className="mt-1"
              required
              aria-invalid={!!errors.confirmed}
              {...register("confirmed")}
            />
            I confirm these details are correct.
          </label>
          {errorFor("confirmed")}
        </>
      )}
      {last && error && (
        <p role="alert" className="text-sm text-overdue">
          {error}
        </p>
      )}
      <p role="status" className="text-sm text-muted">
        {draftMessage}
      </p>
      <div className="form-footer">
        <Button
          onClick={() => {
            try {
              onboardingDraftStorage().setItem(
                "sb-client-intake-draft",
                JSON.stringify({
                  step,
                  values: { ...values, confirmed: false },
                }),
              );
              setDraftMessage("Draft saved for this session.");
            } catch {
              setDraftMessage("Draft storage is unavailable.");
            }
          }}
        >
          Save as draft
        </Button>
        <Button onClick={() => (step ? setStep(step - 1) : onClose())}>
          {step ? "Back" : "Cancel"}
        </Button>
        <Button type="submit" className="primary" disabled={pending}>
          {last ? (pending ? "Saving…" : "Save client") : "Continue"}
        </Button>
      </div>
    </form>
  );
}
