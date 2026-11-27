import { api } from "@/shared/api/client";
import type { Project } from "./types";

export interface ProjectDetails extends Project {
  lead_id: string | null;
}

export interface ProjectUpdate {
  name?: string;
  description?: string | null;
  lead_id?: string | null;
  is_archived?: boolean;
}

export async function getProject(path: string, signal?: AbortSignal) {
  const { data } = await api.get<ProjectDetails>(path, { signal });
  return data;
}

export async function updateProject(path: string, values: ProjectUpdate) {
  const { data } = await api.patch<ProjectDetails>(path, values);
  return data;
}
