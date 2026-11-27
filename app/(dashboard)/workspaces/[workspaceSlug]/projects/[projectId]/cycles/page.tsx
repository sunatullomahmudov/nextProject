import CycleList from "@/features/cycles/CycleList";

export default async function CyclesPage({
  params,
}: PageProps<"/workspaces/[workspaceSlug]/projects/[projectId]/cycles">) {
  const { workspaceSlug, projectId } = await params;

  return <CycleList key={`${workspaceSlug}/${projectId}`} slug={workspaceSlug} projectId={projectId} />;
}
