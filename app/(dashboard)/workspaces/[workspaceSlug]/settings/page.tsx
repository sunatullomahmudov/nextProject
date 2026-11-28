import WorkspaceSettings from "@/features/workspaces/WorkspaceSettings";

export default async function WorkspaceSettingsPage({
  params,
}: PageProps<"/workspaces/[workspaceSlug]/settings">) {
  const { workspaceSlug } = await params;

  return <WorkspaceSettings key={workspaceSlug} slug={workspaceSlug} />;
}
