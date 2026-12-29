import { ContentCrudClient } from "@/components/admin/ContentCrudClient";

export default async function AdminContentResourcePage({
  params,
}: {
  params: Promise<{ resource: string }>;
}) {
  const { resource } = await params;
  return <ContentCrudClient resource={resource} />;
}
