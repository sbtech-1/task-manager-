import type { Marketplace } from "@/types";

export const categories = [
  "Home and kitchen",
  "Beauty and personal care",
  "Fashion and apparel",
  "Electronics",
  "Health and wellness",
  "Grocery and gourmet",
  "Toys and kids",
  "Other",
] as const;
export const salesBands = [
  "Just starting",
  "Under ₹1 lakh",
  "₹1–5 lakh",
  "₹5–20 lakh",
  "Above ₹20 lakh",
] as const;
export const documents = [
  { id: "gst", label: "GST certificate", hint: "Needed for most marketplaces" },
  { id: "pan", label: "PAN card", hint: "Business or proprietor PAN" },
  { id: "bank", label: "Cancelled cheque or bank proof", hint: "For payouts" },
  {
    id: "brand",
    label: "Brand authorization or trademark letter",
    hint: "For brand-registered listings",
  },
  {
    id: "catalog",
    label: "Product catalog",
    hint: "Spreadsheet or product photos",
  },
  { id: "logo", label: "Logo", hint: "Brand logo file" },
] as const;
export type DocumentId = (typeof documents)[number]["id"];
export type AdditionalContact = {
  contactName: string;
  designation: string;
  mobile: string;
  whatsapp: string;
  email: string;
};
export const paymentReceiptMaxBytes = 1024 * 1024;
export type PaymentReceipt = { name: string; dataUrl: string };

export type ClientIntake = {
  paymentReceipt?: PaymentReceipt;
  brandNames?: string[];
  salesChannel?: string;
  totalTurnover?: string;
  marketplaceTurnover?: string;
  d2cTurnover?: string;
  offlineTurnover?: string;
  businessType?: import("./documentStatus").BusinessType;
  contactName: string;
  mobile: string;
  whatsapp?: string;
  designation?: string;
  address?: string;
  additionalContacts?: AdditionalContact[];
  email: string;
  city: string;
  category: string;
  gst: string;
  sellsOn: Marketplace[];
  growOn: Marketplace[];
  monthlySales: string;
  productCount: string;
  documentsReady: DocumentId[];
  otherDocuments?: { name: string; status: import("./documentStatus").DocumentStatus; driveUrl: string }[];
  notes: string;
  confirmedAt: string;
};
