import { ClientDirectory } from "./ClientDirectory";
import { AddNewClientModal } from "./AddNewClientModal";
export function BillingClientsList() {
  return (
    <ClientDirectory billing>
      <AddNewClientModal />
    </ClientDirectory>
  );
}
