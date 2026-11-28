import { ClientDirectory } from "./ClientDirectory";
import { AddNewClientModal } from "./AddNewClientModal";
export function ClientOnboardingList() {
  return (
    <ClientDirectory>
      <AddNewClientModal label="Start onboarding" />
    </ClientDirectory>
  );
}
