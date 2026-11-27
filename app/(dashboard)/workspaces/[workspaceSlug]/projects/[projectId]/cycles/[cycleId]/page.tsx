import CycleDetail from "@/features/cycles/CycleDetail";

export default async function CycleDetailPage({
  params,
}: PageProps<"/workspaces/[workspaceSlug]/projects/[projectId]/cycles/[cycleId]">) {
  const { workspaceSlug, projectId, cycleId } = await params;

  return <CycleDetail key={`${workspaceSlug}/${projectId}/${cycleId}`} slug={workspaceSlug} projectId={projectId} cycleId={cycleId} />;
}
