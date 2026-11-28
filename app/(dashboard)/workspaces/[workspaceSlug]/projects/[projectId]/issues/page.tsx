import IssuesBoard from "@/features/issues/IssuesBoard";

export default async function WorkitemsPage({
  params,
}: PageProps<"/workspaces/[workspaceSlug]/projects/[projectId]/issues">) {
  const { workspaceSlug, projectId } = await params;

  return (
    <section>
      <h1 className="text-2xl font-semibold">Work items</h1>
      <IssuesBoard workspaceSlug={workspaceSlug} projectId={projectId} />
    </section>
  );
}
