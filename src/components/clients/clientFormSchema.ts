import { z } from "zod";
import { isValid, parseISO } from "date-fns";
import {
  businessTypes,
  documentStatuses,
  validDriveUrl,
} from "@/lib/documentStatus";
import { categories, documents, paymentReceiptMaxBytes, salesBands } from "@/lib/clientIntake";
import {
  marketplaces,
  bundleServices,
  validityOptions,
  repeatOptions,
} from "@/lib/onboarding";
const validDate = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && isValid(parseISO(value));
const validPhone = (value: string) =>
  /^(?:\+?91)?[6-9]\d{9}$/.test(value.replace(/[\s-]/g, ""));
const contactSchema = z.object({
  contactName: z.string().trim().min(2, "Enter the contact person’s name.").max(120),
  designation: z.string().trim().max(100),
  mobile: z.string().trim().refine(value => !value || validPhone(value), "Enter a valid Indian mobile number."),
  whatsapp: z.string().trim().refine(validPhone, "Enter a valid WhatsApp number."),
  email: z.string().trim().email("Enter a valid email.").max(254),
});
const documentIds = z.enum([documents[0].id, ...documents.slice(1).map(({ id }) => id)]);
export const clientFormSchema = z
  .object({
    ...contactSchema.shape,
    address: z.string().trim().max(500),
    additionalContacts: z.array(contactSchema),
    businessType: z.union([z.literal(""), z.enum(businessTypes)]),
    documentDetails: z.record(
      documentIds,
      z.object({
        status: z.enum(documentStatuses),
        driveUrl: z
          .string()
          .trim()
          .refine(validDriveUrl, "Enter a Google Drive or Docs HTTPS link.")
          .optional(),
      }),
    ),
    name: z.string().trim().min(2, "Enter the company name.").max(120),
    brandNames: z.array(z.object({ name: z.string().trim().max(120) })).min(1).max(10),
    salesChannel: z.string().trim().max(120),
    totalTurnover: z.string().trim().max(60),
    marketplaceTurnover: z.string().trim().max(60),
    d2cTurnover: z.string().trim().max(60),
    offlineTurnover: z.string().trim().max(60),
    city: z.string().trim().max(100),
    category: z.union([z.literal(""), z.enum(categories)]),
    gst: z
      .string()
      .trim()
      .toUpperCase()
      .refine(
        (value) => !value || /^[A-Z0-9]{15}$/.test(value),
        "Enter a 15-character GST number.",
      ),
    sellsOn: z.array(z.enum(marketplaces)),
    monthlySales: z.union([z.literal(""), z.enum(salesBands)]),
    productCount: z
      .string()
      .trim()
      .regex(/^\d{0,9}$/, "Enter a whole number."),
    documentsReady: z.array(documentIds),
    paymentReceipt: z.object({
      name: z.string().min(1),
      dataUrl: z.string()
        .max(Math.ceil(paymentReceiptMaxBytes / 3) * 4 + 32)
        .regex(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/),
    }).nullish(),
    otherDocuments: z.array(z.object({
      name: z.string().trim().min(1, "Enter a document name.").max(120),
      status: z.enum(documentStatuses),
      driveUrl: z.string().trim().refine(validDriveUrl, "Enter a Google Drive or Docs HTTPS link."),
    })),
    notes: z.string().trim().max(1000),
    confirmed: z
      .boolean()
      .refine(Boolean, "Confirm the details before saving."),
    accountManagerId: z.string(),
    onboardingDate: z.string().refine((value) => !value || validDate(value), "Enter a valid onboarding date."),
    marketplaces: z
      .array(z.enum(marketplaces)),
    reminderDate: z
      .string()
      .refine(
        (value) => value === "" || validDate(value),
        "Enter a valid reminder date.",
      ),
    reminderNote: z.string().trim().max(500),
    repeat: z.enum(repeatOptions),
    services: z
      .array(z.enum(bundleServices)),
    startDate: z
      .string()
      .refine(
        (value) => value === "" || validDate(value),
        "Enter a valid service start date.",
      ),
    validity: z.enum(validityOptions),
  });
export type ClientFormValues = z.infer<typeof clientFormSchema>;
export const clientFormSteps = [
  {
    title: "Contact details",
    fields: [
      "contactName",
      "designation",
      "mobile",
      "whatsapp",
      "email",
      "city",
      "address",
      "additionalContacts",
    ],
  },
  {
    title: "Business details",
    fields: [
      "name",
      "brandNames",
      "salesChannel",
      "totalTurnover",
      "marketplaceTurnover",
      "d2cTurnover",
      "offlineTurnover",
    ],
  },
  { title: "Documents checklist", fields: ["documentDetails", "otherDocuments", "paymentReceipt"] },
  { title: "Review and submit", fields: ["notes", "confirmed"] },
] satisfies { title: string; fields: (keyof ClientFormValues)[] }[];
