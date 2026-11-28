"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { TaskForm } from "./TaskForm";
export function CreateTaskButton({
  projectId,
  compact = false,
}: {
  projectId?: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  return (
    <>
      <Button
        className="primary shrink-0"
        aria-label="New task"
        onClick={() => {
          setSaved(false);
          setOpen(true);
        }}
      >
        <Plus size={21} />
        <span className={compact ? "hidden sm:inline" : ""}>New task</span>
      </Button>
      <span role="status" className="sr-only">
        {saved ? "Task created." : ""}
      </span>
      <Dialog title="Create task" open={open} onOpenChange={setOpen}>
        <TaskForm
          projectId={projectId}
          onSaved={() => {
            setSaved(true);
            setOpen(false);
          }}
          onCancel={() => setOpen(false)}
        />
      </Dialog>
    </>
  );
}
