"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ClientForm } from "./ClientForm";
export function AddNewClientModal() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  return (
    <>
      <Button
        className="primary"
        onClick={() => {
          setOpen(true);
          setSaved(false);
        }}
      >
        <Plus size={22} /> Add New Client
      </Button>
      <Dialog title="Add New Client" open={open} onOpenChange={setOpen} panel>
        <ClientForm
          onClose={() => setOpen(false)}
          onSaved={() => {
            setSaved(true);
            setOpen(false);
          }}
        />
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
