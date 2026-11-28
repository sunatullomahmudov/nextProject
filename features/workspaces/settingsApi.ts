import { api } from "@/shared/api/client";
import type { WorkspaceDetails, WorkspaceForm } from "./types";

const workspaceUrl = (slug: string) => `/workspaces/${encodeURIComponent(slug)}`;

export async function getWorkspace(slug: string, signal?: AbortSignal) {
  const { data } = await api.get<WorkspaceDetails>(workspaceUrl(slug), { signal });
  return data;
}

export async function updateWorkspace(slug: string, values: WorkspaceForm) {
  const { data } = await api.patch<WorkspaceDetails>(workspaceUrl(slug), values);
  return data;
}

export async function transferWorkspace(slug: string, userId: string) {
  const { data } = await api.post<WorkspaceDetails>(`${workspaceUrl(slug)}/transfer-ownership`, { user_id: userId });
  return data;
}

export async function leaveWorkspace(slug: string) {
  await api.post(`${workspaceUrl(slug)}/leave`);
}

export async function deleteWorkspace(slug: string) {
  await api.delete(workspaceUrl(slug));
}
