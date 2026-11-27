import { api } from "@/shared/api/client";
import type { WorkspaceMember } from "./api";

export const projectRoles = ["member", "admin", "viewer"] as const;
export type ProjectRole = (typeof projectRoles)[number];

export interface ProjectMemberForm {
  user_id: string;
  role: ProjectRole;
}

export interface ProjectMember extends ProjectMemberForm {
  user: WorkspaceMember["user"];
}

export async function getProjectMembers(path: string, signal?: AbortSignal) {
  const { data } = await api.get<ProjectMember[]>(`${path}/members`, { signal });
  return data;
}

export async function addProjectMember(path: string, values: ProjectMemberForm) {
  await api.post(`${path}/members`, values);
}

export async function removeProjectMember(path: string, userId: string) {
  await api.delete(`${path}/members/${encodeURIComponent(userId)}`);
}
