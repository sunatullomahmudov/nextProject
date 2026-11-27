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
  await api.post(`/workspaces/${encodeURIComponent(slug)}/members/invite`, values);
}

export async function getInvitation(token: string, signal?: AbortSignal) {
  const { data } = await api.get<Invitation>(`/invites/${encodeURIComponent(token)}`, { signal });
  return data;
}

export async function acceptInvitation(token: string) {
  await api.post(`/invites/${encodeURIComponent(token)}/accept`);
}
