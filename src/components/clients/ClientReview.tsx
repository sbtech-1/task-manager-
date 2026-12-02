import { bundleEndDate } from "@/lib/onboarding";
import { displayDate } from "@/lib/dates";
import { IntakeSummary } from "./IntakeSummary";
import type { ClientFormValues } from "./clientFormSchema";
export function ServiceRun({ start, end }: { start: string; end: string }) {
  return (
    <p className="rounded-md bg-soft px-3 py-2 text-sm font-medium">
      Service runs from {displayDate(start, "MMM d, yyyy")} until{" "}
      {displayDate(end, "MMM d, yyyy")}.
    </p>
  );
}
export function ClientReview({
  values,
  manager,
}: {
  values: ClientFormValues;
  manager?: string;
}) {
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-line bg-canvas p-4">
        <p className="text-lg font-bold">{values.name}</p>
        <p className="mt-1 text-sm text-muted">
          Managed by {manager ?? "—"} · Onboarding{" "}
          {displayDate(values.onboardingDate, "MMM d, yyyy")}
        </p>
      </div>
      <IntakeSummary
        intake={{
          ...values,
          paymentReceipt: values.paymentReceipt ?? undefined,
          brandNames: values.brandNames.map(({ name }) => name.trim()).filter(Boolean),
          businessType: values.businessType || undefined,
          growOn: values.marketplaces,
          notes: "",
        }}
        documentDetails={values.documentDetails}
      />
      {values.services.length > 0 && values.startDate && (
        <>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {values.services.map((service) => (
              <li key={service}>{service}</li>
            ))}
          </ul>
          <ServiceRun
            start={values.startDate}
            end={bundleEndDate(values.startDate, Number(values.validity))}
          />
        </>
      )}
      <p className="text-sm text-muted">
        {values.reminderDate
          ? "Reminder on " +
            displayDate(values.reminderDate, "MMM d, yyyy") +
            " · " +
            values.repeat
          : "No reminder scheduled"}
        {values.reminderNote ? " · " + values.reminderNote : ""}
      </p>
    </div>
  );
}
