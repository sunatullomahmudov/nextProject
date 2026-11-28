import AcceptInvitation from "@/features/invitations/AcceptInvitation";

export default async function AcceptInvitationPage({ params }: PageProps<"/invites/[token]">) {
  const { token } = await params;

  return <AcceptInvitation token={token} />;
}
