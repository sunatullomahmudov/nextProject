import { isAxiosError } from "axios";
import type { Workspace, WorkspaceForm } from "@/features/workspaces/types";
import type { Project, ProjectForm } from "@/features/projects/types";
import { api } from "./client";

const projectsUrl = (slug: string) => `/workspaces/${encodeURIComponent(slug)}/projects/`;

export async function getWorkspaces(signal?: AbortSignal) {
  const { data } = await api.get<Workspace[]>("/workspaces/", { signal });
  return data;
}

export async function addWorkspace(values: WorkspaceForm) {
  const { data } = await api.post<Workspace>("/workspaces/", values);
  return data;
}

export async function getProjects(slug: string, signal?: AbortSignal) {
  const { data } = await api.get<Project[]>(projectsUrl(slug), { signal });
  return data;
}

export async function addProject(slug: string, values: ProjectForm) {
  const { data } = await api.post<Project>(projectsUrl(slug), values);
  return data;
}

export function getRequestError(error: Error) {
  if (isAxiosError(error)) {
    const message = error.response?.data?.error?.message;
    if (typeof message === "string") return message;
  }

  return error.message;
}
