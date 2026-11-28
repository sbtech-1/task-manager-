import type { Client } from "@/types";
import { onboardingProgress } from "@/lib/onboardingTemplates";
import { ProgressBar } from "@/components/common/ProgressBar";
export function OnboardingProgress({ client }: { client: Client }) {
  return (
    <div className="min-w-28">
      <ProgressBar
        label={client.name + " onboarding progress"}
        value={onboardingProgress(client)}
      />
    </div>
  );
}
