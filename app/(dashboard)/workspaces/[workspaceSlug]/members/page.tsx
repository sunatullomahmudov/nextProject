import MemberList from "@/features/members/MemberList";

export default async function WorkspaceMembersPage({
  params,
}: PageProps<"/workspaces/[workspaceSlug]/members">) {
  const { workspaceSlug } = await params;

  return <MemberList key={workspaceSlug} slug={workspaceSlug} />;
}
