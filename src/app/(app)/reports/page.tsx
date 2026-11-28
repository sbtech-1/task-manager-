import { AdminOnly } from "@/components/common/AdminOnly";
import { ReportsPage } from "@/components/reports/ReportsPage";
export const metadata = { title: "Reports" };

export default function Page() {
  return (
    <AdminOnly>
      <ReportsPage />
    </AdminOnly>
  );
}
