import { z } from "zod";
import { isValid, parseISO } from "date-fns";
import {
  businessTypes,
  documentStatuses,
  validDriveUrl,
} from "@/lib/documentStatus";
import { categories, salesBands } from "@/lib/clientIntake";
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
export const clientFormSchema = z
  .object({
    ...contactSchema.shape,
    address: z.string().trim().max(500),
    additionalContacts: z.array(contactSchema),
    businessType: z.union([z.literal(""), z.enum(businessTypes)]),
    documentDetails: z.record(
      z.enum(["gst", "pan", "bank", "brand", "catalog"]),
      z.object({
        status: z.enum(documentStatuses),
        driveUrl: z
          .string()
          .trim()
          .refine(validDriveUrl, "Enter a Google Drive or Docs HTTPS link.")
          .optional(),
      }),
    ),
    name: z.string().trim().min(2, "Enter the client name.").max(120),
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
    documentsReady: z.array(z.enum(["gst", "pan", "bank", "brand", "catalog"])),
    notes: z.string().trim().max(1000),
    confirmed: z
      .boolean()
      .refine(Boolean, "Confirm the details before saving."),
    accountManagerId: z.string().min(1, "Select an account manager."),
    onboardingDate: z.string().refine(validDate, "Enter an onboarding date."),
    marketplaces: z
      .array(z.enum(marketplaces))
      .min(1, "Select at least one marketplace."),
    reminderDate: z
      .string()
      .refine(
        (value) => value === "" || validDate(value),
        "Enter a valid reminder date.",
      ),
    reminderNote: z.string().trim().max(500),
    repeat: z.enum(repeatOptions),
    services: z
      .array(z.enum(bundleServices))
      .min(1, "Select at least one service."),
    startDate: z
      .string()
      .refine(
        (value) => value === "" || validDate(value),
        "Enter a valid service start date.",
      ),
    validity: z.enum(validityOptions),
  })
  .superRefine((values, context) => {
    if (values.services.length && !values.startDate)
      context.addIssue({
        code: "custom",
        path: ["startDate"],
        message: "Enter a start date for the bundle.",
      });
    if (values.startDate && !values.services.length)
      context.addIssue({
        code: "custom",
        path: ["services"],
        message: "Select at least one bundle service.",
      });
    if (
      !values.reminderDate &&
      (values.reminderNote || values.repeat !== "Does not repeat")
    )
      context.addIssue({
        code: "custom",
        path: ["reminderDate"],
        message: "Enter a date for the reminder.",
      });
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
    title: "Business, marketplaces and services",
    fields: [
      "name",
      "businessType",
      "category",
      "gst",
      "accountManagerId",
      "onboardingDate",
      "sellsOn",
      "marketplaces",
      "monthlySales",
      "productCount",
      "services",
      "startDate",
      "validity",
      "reminderDate",
      "reminderNote",
      "repeat",
    ],
  },
  { title: "Documents", fields: ["documentDetails"] },
  { title: "Review and submit", fields: ["notes", "confirmed"] },
] satisfies { title: string; fields: (keyof ClientFormValues)[] }[];
