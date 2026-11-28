import { z } from "zod";
import { isValid, parseISO } from "date-fns";
import {
  marketplaces,
  bundleServices,
  validityOptions,
  repeatOptions,
} from "@/lib/onboarding";
const validDate = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && isValid(parseISO(value));
export const clientFormSchema = z
  .object({
    name: z.string().trim().min(2, "Enter the client name.").max(120),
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
    services: z.array(z.enum(bundleServices)),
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
    title: "Client details",
    fields: ["name", "accountManagerId", "onboardingDate"],
  },
  { title: "Marketplaces", fields: ["marketplaces"] },
  {
    title: "Bundle & reminder",
    fields: [
      "services",
      "startDate",
      "validity",
      "reminderDate",
      "reminderNote",
      "repeat",
    ],
  },
  { title: "Review", fields: [] },
] satisfies { title: string; fields: (keyof ClientFormValues)[] }[];
