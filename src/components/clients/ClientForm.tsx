"use client";
import { useState } from "react";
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
import { ClientReview, ServiceRun } from "./ClientReview";
import {
  clientFormSchema,
  clientFormSteps,
  type ClientFormValues,
} from "./clientFormSchema";
const months = { "1": 1, "3": 3, "6": 6, "12": 12 } as const;
const descriptions = [
  "Set the client name, owner, and onboarding date.",
  "Choose the marketplaces this client will use.",
  "Set the services, coverage period, and follow-up reminder.",
  "Check the client record before saving.",
];
export function ClientForm({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: () => void;
}) {
  const { data, run, pending, error } = useWorkspace();
  const [step, setStep] = useState(0);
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
        api.createClient({
          name: values.name,
          accountManagerId: values.accountManagerId,
          marketplaces: values.marketplaces,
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
        }),
      onSaved,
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
      <ol aria-label="Onboarding steps" className="grid grid-cols-4 gap-2">
        {clientFormSteps.map((item, index) => (
          <li
            key={item.title}
            aria-current={step === index ? "step" : undefined}
            className={
              "border-t-4 pt-2 text-xs font-semibold " +
              (index <= step
                ? "border-accent text-ink"
                : "border-line text-muted")
            }
          >
            {item.title}
          </li>
        ))}
      </ol>
      <div>
        <h3 className="font-semibold">{clientFormSteps[step].title}</h3>
        <p className="mt-1 text-sm text-muted">{descriptions[step]}</p>
      </div>
      {step === 0 && (
        <div className="grid gap-4">
          <label>
            Client Name *
            <input
              maxLength={120}
              {...register("name")}
              aria-required="true"
              aria-invalid={!!errors.name}
            />
            {errorFor("name")}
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
        </div>
      )}
      {step === 1 && (
        <Controller
          control={control}
          name="marketplaces"
          render={({ field }) => (
            <ChoiceChips
              label="Marketplace Selection *"
              options={marketplaces}
              value={field.value}
              onChange={field.onChange}
              error={errors.marketplaces?.message}
            />
          )}
        />
      )}
      {step === 2 && (
        <div className="grid gap-5">
          <Controller
            control={control}
            name="services"
            render={({ field }) => (
              <ChoiceChips
                label="Bundle services"
                options={bundleServices}
                value={field.value}
                onChange={field.onChange}
                error={errors.services?.message}
              />
            )}
          />
          <div className="grid gap-3 sm:grid-cols-2">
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
            <div className="grid gap-3 sm:grid-cols-2">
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
      {last && (
        <ClientReview
          values={values}
          manager={
            managers.find((user) => user.id === values.accountManagerId)?.name
          }
        />
      )}
      {last && error && (
        <p role="alert" className="text-sm text-overdue">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2 border-t border-line pt-4">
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
