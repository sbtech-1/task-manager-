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
    <html lang="en" data-theme="system" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var theme=localStorage.getItem("sb-auth-theme");if(theme==="light"||theme==="dark"||theme==="system")document.documentElement.dataset.theme=theme}catch{}` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
