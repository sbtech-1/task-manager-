import { BillingRecord } from "@/components/clients/BillingRecord";

export default async function BillingClientPage({ params }: { params: Promise<{ id: string }> }) {
  return <BillingRecord id={(await params).id} />;
}
