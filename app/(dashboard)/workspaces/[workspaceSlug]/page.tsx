import WorkspaceOverview from "@/features/workspaces/WorkspaceOverview";

export default async function WorkspaceOverviewPage({
  params,
}: PageProps<"/workspaces/[workspaceSlug]">) {
  const { workspaceSlug } = await params;
  return <WorkspaceOverview slug={workspaceSlug} />;
}
