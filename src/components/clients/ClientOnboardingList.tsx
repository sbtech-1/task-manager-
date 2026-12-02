import { ClientDirectory } from "./ClientDirectory";
import { Plus } from "lucide-react";
import { onboardingWindowPath } from "@/lib/onboardingWindow";
export function ClientOnboardingList() {
  return (
    <ClientDirectory>
      <a href={onboardingWindowPath} target="_blank" rel="opener" className="button primary">
        <Plus size={22} aria-hidden="true" /> Start onboarding
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </ClientDirectory>
  );
}
