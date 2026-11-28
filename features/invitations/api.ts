import type { MemberRole } from "@/features/members/api";
import { api } from "@/shared/api/client";

export interface InviteForm {
  email: string;
  role: MemberRole;
}

interface Invitation {
  email: string;
  role: MemberRole;
  expires_at: string;
  workspace: { name: string; slug: string };
  invited_by: { display_name: string };
}

export async function inviteMember(slug: string, values: InviteForm) {
  const { data } = await api.post<{ token?: string }>(
    `/workspaces/${encodeURIComponent(slug)}/members/invite`,
    values,
  );
  if (typeof data?.token !== "string" || !data.token.trim()) {
    throw new Error("The server did not return an invitation code.");
  }
  return data.token;
}

export async function getInvitation(token: string, signal?: AbortSignal) {
  const { data } = await api.get<Invitation>(`/invites/${encodeURIComponent(token)}`, { signal });
  return data;
}

export async function acceptInvitation(token: string) {
  await api.post(`/invites/${encodeURIComponent(token)}/accept`);
}

export async function acceptWorkspaceInvite(token: string) {
  const invitation = await getInvitation(token);
  await acceptInvitation(token);
  return invitation.workspace.slug;
}
