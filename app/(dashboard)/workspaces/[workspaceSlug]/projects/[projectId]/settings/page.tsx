import ProjectSettings from "@/features/projects/ProjectSettings";

export default async function ProjectSettingsPage({
  params,
}: PageProps<"/workspaces/[workspaceSlug]/projects/[projectId]/settings">) {
  const { workspaceSlug, projectId } = await params;

  return <ProjectSettings key={`${workspaceSlug}/${projectId}`} slug={workspaceSlug} projectId={projectId} />;
}
