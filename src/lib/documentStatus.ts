import type { Client } from "@/types";
import { documents, type DocumentId } from "./clientIntake";
export const documentStatuses = [
  "Ready",
  "Requested",
  "Received",
  "Verified",
] as const;
export type DocumentStatus = (typeof documentStatuses)[number];
export type ClientDocuments = Partial<
  Record<DocumentId, { status: DocumentStatus; driveUrl?: string }>
>;
export const businessTypes = ["Proprietorship", "Company", "Other"] as const;
export type BusinessType = (typeof businessTypes)[number];
export function documentLabel(id: DocumentId, type?: BusinessType) {
  return id === "pan" && type === "Proprietorship"
    ? "Personal PAN"
    : id === "pan" && type === "Company"
      ? "Business PAN"
      : (documents.find((item) => item.id === id)?.label ?? id);
}
export const documentState = (client: Client, id: DocumentId) =>
  client.documents?.[id]?.status ??
  (client.intake?.documentsReady.includes(id) ? "Ready" : "Requested");
export const pendingDocuments = (client: Client) =>
  documents.filter((doc) => {
    if (doc.id === "logo" && !client.documents?.logo && !client.intake?.documentsReady.includes("logo")) return false;
    return ["Requested", "Ready"].includes(documentState(client, doc.id));
  });
export function validDriveUrl(value: string) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      ["drive.google.com", "docs.google.com"].includes(url.hostname) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}
