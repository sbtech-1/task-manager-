"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ClientForm } from "./ClientForm";
import { QuickClientForm } from "./QuickClientForm";
export function AddNewClientModal({
  label = "Add New Client",
}: {
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [quick, setQuick] = useState(false);
  const finish = () => {
    setSaved(true);
    setOpen(false);
  };
  return (
    <>
      <Button
        className="primary"
        onClick={() => {
          setOpen(true);
          setSaved(false);
          setQuick(false);
        }}
      >
        <Plus size={22} /> {label}
      </Button>
      <Dialog title={label} open={open} onOpenChange={setOpen} panel>
        <div className="mb-4 flex gap-2">
          <Button aria-pressed={!quick} onClick={() => setQuick(false)}>
            Full onboarding
          </Button>
          <Button aria-pressed={quick} onClick={() => setQuick(true)}>
            Quick add
          </Button>
        </div>
        {quick ? (
          <QuickClientForm onSaved={finish} />
        ) : (
          <ClientForm onClose={() => setOpen(false)} onSaved={finish} />
        )}
      </Dialog>
      {saved && (
        <p
          role="status"
          className="basis-full text-sm font-medium text-success"
        >
          Client added to Billing and Service.
        </p>
      )}
    </>
  );
}
