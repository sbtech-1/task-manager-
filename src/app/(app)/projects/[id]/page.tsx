import { ProjectDetail } from "@/components/projects/ProjectDetail";
export const metadata = { title: "Project details" };

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProjectDetail id={id} />;
}
