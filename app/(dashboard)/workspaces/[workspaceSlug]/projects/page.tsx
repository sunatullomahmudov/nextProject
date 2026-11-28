import ProjectList from "@/features/projects/ProjectList";

export default async function ProjectsPage({
  params, searchParams,
}: PageProps<"/workspaces/[workspaceSlug]/projects">) {
  const { workspaceSlug } = await params;

  const { scope } = await searchParams;
  const issueScope = scope === "mine" || scope === "all" ? scope : undefined;
  return <ProjectList key={workspaceSlug} slug={workspaceSlug} issueScope={issueScope} />;
}
