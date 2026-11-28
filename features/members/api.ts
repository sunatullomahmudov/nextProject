import { api } from "@/shared/api/client";

export const memberRoles = ["member", "admin", "guest"] as const;
export type MemberRole = (typeof memberRoles)[number];

export interface WorkspaceMember {
  user_id: string;
  role: MemberRole | "owner";
  user: {
    display_name: string;
    email: string;
    avatar_url: string | null;
  };
}

const membersUrl = (slug: string) => `/workspaces/${encodeURIComponent(slug)}/members`;

export async function getMembers(slug: string, signal?: AbortSignal) {
  const { data } = await api.get<WorkspaceMember[]>(membersUrl(slug), { signal });
  return data;
}

export async function changeMemberRole(slug: string, userId: string, role: MemberRole) {
  await api.patch(`${membersUrl(slug)}/${encodeURIComponent(userId)}`, { role });
}

export async function removeMember(slug: string, userId: string) {
  await api.delete(`${membersUrl(slug)}/${encodeURIComponent(userId)}`);
}
