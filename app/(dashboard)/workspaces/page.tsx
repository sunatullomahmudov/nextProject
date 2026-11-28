import WorkspaceList from "@/features/workspaces/WorkspaceList";
import { getWorkspaceSection } from "@/features/workspaces/navigation";

export default async function WorkspacesPage({ searchParams }: PageProps<"/workspaces">) {
  const { view } = await searchParams;
  return <WorkspaceList section={getWorkspaceSection(view)} />;
}
