import type { ReactNode } from "react";
import { AuthShell } from "@/components/auth/AuthShell";

export default function SignInLayout({ children }: { children: ReactNode }) {
  return <AuthShell name={process.env.NEXT_PUBLIC_CRM_NAME || "Sellers Buddy"}>{children}</AuthShell>;
}
