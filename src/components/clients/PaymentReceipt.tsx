"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { paymentReceiptMaxBytes, type PaymentReceipt } from "@/lib/clientIntake";

const receiptTypes = ["image/png", "image/jpeg", "image/webp"];

export function PaymentReceiptPreview({ receipt }: { receipt: PaymentReceipt }) {
  return (
    <figure className="space-y-2">
      <Image
        src={receipt.dataUrl}
        alt="Payment receipt screenshot"
        width={360}
        height={240}
        unoptimized
        className="h-auto max-h-64 w-auto max-w-full rounded-md border border-line object-contain"
      />
      <figcaption className="break-all text-xs text-muted">{receipt.name}</figcaption>
    </figure>
  );
}

export function PaymentReceiptField({
  value,
  onChange,
  reading,
  setReading,
}: {
  value?: PaymentReceipt | null;
  onChange: (receipt: PaymentReceipt | null) => void;
  reading: boolean;
  setReading: (reading: boolean) => void;
}) {
  const [error, setError] = useState("");

  return (
    <fieldset className="space-y-3 border-t border-line pt-3">
      <legend className="pr-2 text-sm font-semibold">Payment receipt</legend>
      <label>
        Upload payment screenshot
        <input
          type="file"
          accept={receiptTypes.join(",")}
          disabled={reading}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (!file) return;
            setError("");
            if (!receiptTypes.includes(file.type) || !file.size || file.size > paymentReceiptMaxBytes) {
              setError("Choose a PNG, JPG or WebP image up to 1 MB.");
              return;
            }

            setReading(true);
            const reader = new FileReader();
            reader.onload = () => {
              if (typeof reader.result === "string") {
                onChange({ name: file.name, dataUrl: reader.result });
              }
            };
            reader.onerror = () => setError("Could not read the image. Try uploading it again.");
            reader.onloadend = () => setReading(false);
            reader.readAsDataURL(file);
          }}
        />
      </label>
      <p className="text-xs text-muted">PNG, JPG or WebP up to 1 MB.</p>
      {reading && <p role="status" className="text-xs">Reading screenshot…</p>}
      {error && <p role="alert" className="text-xs text-overdue">{error}</p>}
      {value && (
        <>
          <PaymentReceiptPreview receipt={value} />
          <Button disabled={reading} onClick={() => { onChange(null); setError(""); }}>
            Remove screenshot
          </Button>
        </>
      )}
    </fieldset>
  );
}
