"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Brand } from "@/components/layout/Brand";
import { WorkspaceProvider, useWorkspace } from "@/lib/workspace";
import { ClientForm } from "./ClientForm";
import { QuickClientForm } from "./QuickClientForm";

function OnboardingAccess({ children }: { children: React.ReactNode }) {
  const { can } = useWorkspace();
  return can("Onboarding:Create")
    ? children : <p role="status">Your role cannot start client onboarding.</p>;
}

export function OnboardingWindow() {
  const [quick, setQuick] = useState(false);
  const [saved, setSaved] = useState(false);
  const finish = () => setSaved(true);
  return (
    <>
      <header className="bg-sidebar px-5 py-4"><Brand /></header>
      <main className="mx-auto max-w-2xl px-4 py-6 sm:px-6">
        <h1 className="mb-4">Start onboarding</h1>
        <WorkspaceProvider><OnboardingAccess>
          {saved ? <section className="space-y-3"><p role="status">Client saved.</p><Link className="button" href="/service/onboarding">Open client list</Link></section> : <>
            <div className="mb-5 flex flex-wrap gap-2">
              <Button aria-pressed={!quick} onClick={() => setQuick(false)}>Full onboarding</Button>
              <Button aria-pressed={quick} onClick={() => setQuick(true)}>Quick add</Button>
            </div>
            {quick ? <QuickClientForm onSaved={finish} /> : <ClientForm onClose={() => window.location.assign("/service/onboarding")} onSaved={finish} />}
          </>}
        </OnboardingAccess></WorkspaceProvider>
      </main>
    </>
  );
}
