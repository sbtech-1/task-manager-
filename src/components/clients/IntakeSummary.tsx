import { documents, type ClientIntake } from "@/lib/clientIntake";
import { DocumentViewLink } from "./DocumentViewLink";
import { PaymentReceiptPreview } from "./PaymentReceipt";
import { MarketplaceChips } from "./MarketplaceChips";
import { documentLabel, type ClientDocuments } from "@/lib/documentStatus";

export function IntakeSummary({
  intake,
  documentDetails,
}: {
  intake: Omit<ClientIntake, "confirmedAt">;
  documentDetails?: ClientDocuments;
}) {
  const businessFields = [
    ["Brand names", intake.brandNames?.join(", ")],
    ["Sales channel", intake.salesChannel],
    ["Current turnover (total)", intake.totalTurnover],
    ["Online / Marketplaces", intake.marketplaceTurnover],
    ["D2C", intake.d2cTurnover],
    ["Offline", intake.offlineTurnover],
  ];
  const fields = [
    ["Contact", intake.contactName],
    ["Designation", intake.designation],
    ["Mobile number", intake.whatsapp === undefined ? "" : intake.mobile],
    ["WhatsApp", intake.whatsapp ?? intake.mobile],
    ["Email", intake.email],
    ["City", intake.city],
    ["Address", intake.address],
    ...businessFields.filter(([, value]) => !!value),
    ["Category", intake.category],
    ["GST number", intake.gst],
    ["Monthly online sales", intake.monthlySales],
    ["Approx. product count", intake.productCount],
  ];
  return (
    <div className="space-y-4 text-sm">
      <dl className="grid grid-cols-2 gap-3">
        {fields.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs font-medium text-muted">{label}</dt>
            <dd className="break-words">{value || "—"}</dd>
          </div>
        ))}
      </dl>
      {!!intake.additionalContacts?.length && (
        <section className="space-y-2">
          <h3 className="font-semibold">Additional contacts</h3>
          <ul className="divide-y divide-line">
            {intake.additionalContacts.map((contact, index) => (
              <li key={index} className="break-words py-2">
                <p className="font-medium">{contact.contactName}</p>
                {contact.designation && <p className="text-muted">{contact.designation}</p>}
                {contact.mobile && <p>Mobile number {contact.mobile}</p>}
                <p>WhatsApp {contact.whatsapp}</p>
                <p>{contact.email}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {(
          [
            ["Sells on today", intake.sellsOn],
            ["Wants to grow on", intake.growOn],
          ] as const
        ).map(([label, items]) => (
          <div key={label}>
            <p className="mb-1 font-semibold">{label}</p>
            {items.length ? (
              <MarketplaceChips items={items} />
            ) : (
              <p className="text-muted">None selected</p>
            )}
          </div>
        ))}
      </div>
      <div>
        <p className="font-semibold">Document readiness</p>
        <ul className="mt-1 divide-y divide-line">
          {documents.map((document) => {
            const status =
              documentDetails?.[document.id]?.status ??
              (intake.documentsReady.includes(document.id)
                ? "Ready"
                : "Requested");
            return (
              <li
                key={document.id}
                className="flex flex-wrap items-center justify-between gap-3 py-2"
              >
                {documentLabel(document.id, intake.businessType)}
                <span
                  className={
                    status !== "Requested"
                      ? "chip bg-success/10 text-success"
                      : "chip text-muted"
                  }
                >
                  {status}
                </span>
                <DocumentViewLink url={documentDetails?.[document.id]?.driveUrl} name={documentLabel(document.id, intake.businessType)} />
              </li>
            );
          })}
          {intake.otherDocuments?.map((document, index) => (
            <li key={index} className="flex flex-wrap items-center justify-between gap-3 py-2">
              <span className="break-all">{document.name}</span>
              <span className="chip">{document.status}</span>
              <DocumentViewLink url={document.driveUrl} name={document.name} />
            </li>
          ))}
        </ul>
      </div>
      {intake.paymentReceipt && (
        <section className="space-y-2">
          <h3 className="font-semibold">Payment receipt</h3>
          <PaymentReceiptPreview receipt={intake.paymentReceipt} />
        </section>
      )}
      {intake.notes && (
        <div>
          <p className="font-semibold">Other details / remarks</p>
          <p className="whitespace-pre-wrap break-words text-muted">
            {intake.notes}
          </p>
        </div>
      )}
    </div>
  );
}
