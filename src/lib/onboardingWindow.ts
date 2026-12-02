export const onboardingWindowPath = "/service/onboarding/new";
export const onboardingSavedEvent = "sb-onboarding-window-saved";

export function onboardingOpener(): Window | undefined {
  if (typeof window === "undefined" || window.location.pathname !== onboardingWindowPath) return;
  try {
    const opener: Window | null = window.opener;
    if (opener && !opener.closed && opener.location.origin === window.location.origin) return opener;
  } catch {
    // A standalone form can still use its own session.
  }
}

export function onboardingDraftStorage(): Storage {
  return onboardingOpener()?.sessionStorage ?? window.sessionStorage;
}
