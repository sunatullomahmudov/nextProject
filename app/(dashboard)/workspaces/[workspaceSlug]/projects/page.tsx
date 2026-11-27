import ProjectList from "@/features/projects/ProjectList";

export default async function ProjectsPage({
  params,
}: PageProps<"/workspaces/[workspaceSlug]/projects">) {
  const { workspaceSlug } = await params;

  return <ProjectList key={workspaceSlug} slug={workspaceSlug} />;
}
