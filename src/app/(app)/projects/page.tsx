import { DeliveryWorkspace } from "@/components/projects/DeliveryWorkspace";
import { serverAccessEnabled } from "@/lib/serverAccess";
import { Projects } from "@/components/projects/Projects";
export const metadata = { title: "Projects" };

export default function Page() {
  return serverAccessEnabled ? <DeliveryWorkspace /> : <Projects />;
}
