import { CircleCheck, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
export function MarkCompleteButton({
  complete,
  pending,
  onClick,
}: {
  complete: boolean;
  pending: boolean;
  onClick: () => void;
}) {
  const Icon = complete ? RotateCcw : CircleCheck;
  return (
    <Button
      className={complete ? "text-success" : "primary"}
      disabled={pending}
      onClick={onClick}
    >
      <Icon size={21} />
      {complete ? "Reopen task" : "Mark complete"}
    </Button>
  );
}
