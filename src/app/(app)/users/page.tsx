import { AdminOnly } from "@/components/common/AdminOnly";
import { UsersPage } from "@/components/users/UsersPage";
export const metadata = { title: "Users" };

export default function Page() {
  return (
    <AdminOnly>
      <UsersPage />
    </AdminOnly>
  );
}
