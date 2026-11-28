"use client";
import { useState } from "react";
import { MailPlus, UserPlus } from "lucide-react";
import { useWorkspace } from "@/lib/workspace";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/layout/PageHeader";
import { UsersTable } from "./UsersTable";
import { InviteUserModal } from "./InviteUserModal";
export function UsersPage() {
  const [invite, setInvite] = useState(false);
  const { data } = useWorkspace();
  return (
    <>
      <PageHeader
        title="Users"
        description="See who is working now and invite workspace members."
      >
        <div className="flex flex-wrap gap-2">
          <span
            title="Coming soon"
            tabIndex={0}
            aria-label="Create user is coming soon"
          >
            <Button disabled>
              <UserPlus size={21} /> Create user
            </Button>
          </span>
          <Button className="primary" onClick={() => setInvite(true)}>
            <MailPlus size={21} /> Invite user
          </Button>
        </div>
      </PageHeader>
      <UsersTable users={data.users} />
      <InviteUserModal open={invite} onClose={() => setInvite(false)} />
    </>
  );
}
