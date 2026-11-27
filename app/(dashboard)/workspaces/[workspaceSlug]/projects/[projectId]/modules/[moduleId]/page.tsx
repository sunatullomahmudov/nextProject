import ModuleDetail from "@/features/modules/ModuleDetail";

export default async function ModulePage({
  params,
}: PageProps<"/workspaces/[workspaceSlug]/projects/[projectId]/modules/[moduleId]">) {
  const { workspaceSlug, projectId, moduleId } = await params;

  return (
    <ModuleDetail
      key={`${workspaceSlug}/${projectId}/${moduleId}`}
      slug={workspaceSlug}
      projectId={projectId}
      moduleId={moduleId}
    />
  );
}
