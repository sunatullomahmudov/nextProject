import type { MemberRole } from "@/features/members/api";
import { api } from "@/shared/api/client";

export interface InviteForm {
  email: string;
  role: MemberRole;
}

export async function inviteMember(slug: string, values: InviteForm) {
  await api.post(`/workspaces/${encodeURIComponent(slug)}/members/invite`, values);
}
