import ModuleList from "@/features/modules/ModuleList";

export default async function ModulesPage({
  params,
}: PageProps<"/workspaces/[workspaceSlug]/projects/[projectId]/modules">) {
  const { workspaceSlug, projectId } = await params;

  return <ModuleList key={`${workspaceSlug}/${projectId}`} slug={workspaceSlug} projectId={projectId} />;
}
