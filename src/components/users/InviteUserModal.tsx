import { Dialog } from "@/components/ui/Dialog";
import { UserForm } from "./UserForm";
export function InviteUserModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Dialog
      title="Invite users"
      open={open}
      onOpenChange={(value) => {
        if (!value) onClose();
      }}
    >
      <UserForm invite onClose={onClose} />
    </Dialog>
  );
}
