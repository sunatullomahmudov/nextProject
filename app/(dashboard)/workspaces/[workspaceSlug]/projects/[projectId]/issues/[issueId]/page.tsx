import IssueDetail from "@/features/issues/IssueDetail";

export default async function WorkitemdetailsPage({
  params,
}: PageProps<"/workspaces/[workspaceSlug]/projects/[projectId]/issues/[issueId]">) {
  const { workspaceSlug, projectId, issueId } = await params;

  return (
    <IssueDetail
      key={`${workspaceSlug}/${projectId}/${issueId}`}
      workspaceSlug={workspaceSlug}
      projectId={projectId}
      issueId={issueId}
    />
  );
}
