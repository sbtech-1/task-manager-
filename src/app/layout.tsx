import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@/styles/globals.css";
export const metadata: Metadata = {
  title: { default: "Sellers Buddy", template: "%s | Sellers Buddy" },
  description: "Sellers Buddy internal workspace",
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
