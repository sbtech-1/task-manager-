import type { ReactNode } from "react";
import { Inter_Tight } from "next/font/google";
import "@fontsource-variable/jetbrains-mono";
import "./auth.css";

const interTight = Inter_Tight({ subsets: ["latin"], display: "swap", variable: "--auth-heading-font" });

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <div className={interTight.variable}>{children}</div>;
}
