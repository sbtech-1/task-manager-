"use client";
import { useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import { onboardingDraftStorage } from "@/lib/onboardingWindow";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/Button";
import { useWorkspace } from "@/lib/workspace";
import { api } from "@/lib/api";
import { bundleEndDate } from "@/lib/onboarding";
import { IntakeDocuments, OtherDocumentFields } from "./IntakeDocuments";
import { documents } from "@/lib/clientIntake";
import { BrandContactFields, BusinessDetailsFields } from "./IntakeFields";
import { PaymentReceiptField } from "./PaymentReceipt";
import { ClientReview } from "./ClientReview";
import {
  clientFormSchema,
  clientFormSteps,
  type ClientFormValues,
} from "./clientFormSchema";
const months = { "1": 1, "3": 3, "6": 6, "12": 12 } as const;
const descriptions = [
  "Enter the primary contact and add another contact if needed.",
  "Enter the company, brands, sales channel and current turnover.",
  "Record document status and optional Google Drive links.",
  "Review the onboarding record and confirm the details.",
];
export function ClientForm({
  onClose,
  onSaved,
  initialValues,
  salesLeadId,
  draftKey = "sb-client-intake-draft",
}: {
  onClose: () => void;
  onSaved: () => void;
  initialValues?: Partial<ClientFormValues>;
  salesLeadId?: string;
  draftKey?: string;
}) {
  const { data, user, can, run, pending, error } = useWorkspace();
  const receiptAllowed = can("Billing:Create");
  const [draft] = useState<{
    step: number;
    values: Partial<ClientFormValues>;
  } | null>(() => {
    try {
      return JSON.parse(
        onboardingDraftStorage().getItem(draftKey) ?? "null",
      );
    } catch {
      return null;
    }
  });
  const [step, setStep] = useState(Math.min(3, Math.max(0, draft?.step ?? 0)));
  const [readingReceipt, setReadingReceipt] = useState(false);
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
      brandNames: [{ name: "" }],
      salesChannel: "",
      totalTurnover: "",
      marketplaceTurnover: "",
      d2cTurnover: "",
      offlineTurnover: "",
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
      otherDocuments: [],
      paymentReceipt: null,
      ...initialValues,
      ...draft?.values,
    },
  });
  const values = watch();
  const managerId = values.accountManagerId || user.id;
  const onboardingDate = values.onboardingDate || format(new Date(), "yyyy-MM-dd");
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
            salesLeadId,
            documents: values.documentDetails,
            accountManagerId: managerId,
            marketplaces: [
              ...new Set([...values.sellsOn, ...values.marketplaces]),
            ],
            intake: {
              brandNames: values.brandNames.map(({ name }) => name).filter(Boolean),
              salesChannel: values.salesChannel,
              totalTurnover: values.totalTurnover,
              marketplaceTurnover: values.marketplaceTurnover,
              d2cTurnover: values.d2cTurnover,
              offlineTurnover: values.offlineTurnover,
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
              otherDocuments: values.otherDocuments,
              paymentReceipt: receiptAllowed ? values.paymentReceipt ?? undefined : undefined,
              notes: values.notes,
              confirmedAt: new Date().toISOString(),
            },
            onboardingDate,
            reminder: values.reminderDate
              ? {
                  date: values.reminderDate,
                  note: values.reminderNote,
                  repeat: values.repeat,
                }
              : null,
            bundle: values.services.length && values.startDate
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
          onboardingDraftStorage().removeItem(draftKey);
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
        if (readingReceipt) return;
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
        <BusinessDetailsFields register={register} errors={errors} control={control} />
      )}
      {step === 2 && (
        <>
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
          <OtherDocumentFields control={control} register={register} errors={errors.otherDocuments} />
          {receiptAllowed && <Controller
            control={control}
            name="paymentReceipt"
            render={({ field }) => (
              <PaymentReceiptField value={field.value} onChange={field.onChange} reading={readingReceipt} setReading={setReadingReceipt} />
            )}
          />}
        </>
      )}
      {last && (
        <>
          <ClientReview
            values={{ ...values, onboardingDate, paymentReceipt: receiptAllowed ? values.paymentReceipt : null }}
            manager={
              managers.find((user) => user.id === managerId)?.name
            }
          />
          <label>
            Other details / remarks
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
          disabled={readingReceipt}
          onClick={() => {
            try {
              onboardingDraftStorage().setItem(
                draftKey,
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
        <Button disabled={readingReceipt} onClick={() => (step ? setStep(step - 1) : onClose())}>
          {step ? "Back" : "Cancel"}
        </Button>
        <Button type="submit" className="primary" disabled={pending || readingReceipt}>
          {last ? (pending ? "Saving…" : "Save client") : "Continue"}
        </Button>
      </div>
    </form>
  );
}
