import { Dialog } from "@/components/ui/Dialog";
import { UserForm } from "./UserForm";
export function CreateUserModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Dialog
      title="Create user"
      open={open}
      onOpenChange={(value) => {
        if (!value) onClose();
      }}
    >
      <UserForm invite={false} onClose={onClose} />
    </Dialog>
  );
}
