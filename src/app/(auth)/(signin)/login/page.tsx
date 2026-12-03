import { AuthForm } from "@/components/layout/AuthForm";
export const metadata = { title: { absolute: "Sign in · Sellers Buddy" } };

export default async function Login({ searchParams }: { searchParams: Promise<{ reason?: string | string[] }> }) {
  const { reason } = await searchParams;
  return <AuthForm timedOut={reason === "timeout"} />;
}
