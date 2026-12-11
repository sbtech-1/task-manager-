export const leadStatuses = ["New", "Contacted", "Qualified", "Won", "Lost"] as const;
export const leadSources = ["Referral", "Website", "Facebook", "Instagram", "Phone", "Other"] as const;
export type Lead = {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  source: (typeof leadSources)[number];
  status: (typeof leadStatuses)[number];
  ownerId: string | null;
  ownerName: string | null;
  followUp: string;
  revision: number;
  serviceOwnerName?: string | null;
  clientId?: string | null;
  billingHandoff?: string | null;
  activated?: number;
  projectCreated?: number;
};
export type LeadActivity = {
  revision: number;
  actorName: string;
  status: Lead["status"];
  followUp: string;
  note: string;
  recordedAt: string;
};
