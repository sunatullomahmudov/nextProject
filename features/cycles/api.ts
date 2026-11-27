import { api } from "@/shared/api/client";

export interface CycleForm {
  name: string;
  description: string;
  start_date: string;
  end_date: string;
}

export interface CycleValues {
  name: string;
  description: string;
  start_date: string | null;
  end_date: string | null;
}

export interface Cycle {
  id: string;
  project_id: string;
  name: string;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  status: "upcoming" | "active" | "completed";
}

export interface CycleProgress {
  total: number;
  backlog: number;
  unstarted: number;
  started: number;
  completed: number;
  cancelled: number;
  completion_percentage: number;
}

export interface CycleDetails extends Cycle {
  progress: CycleProgress;
}

export interface CycleIssue {
  id: string;
  title: string;
  sequence_id: number;
  state_id: string;
  assignees: { user_id?: string; user?: { display_name: string; avatar_url: string | null } }[];
}

interface IssuePage {
  data: CycleIssue[];
  next_cursor: string | null;
}

const cycleUrl = (path: string, id: string) => `${path}/cycles/${encodeURIComponent(id)}`;

export async function getCycles(path: string, signal?: AbortSignal) {
  const { data } = await api.get<Cycle[]>(`${path}/cycles/`, { signal });
  return data;
}

export async function getCycle(path: string, projectId: string, id: string, signal?: AbortSignal) {
  const { data } = await api.get<CycleDetails>(cycleUrl(path, id), { signal });
  if (data.project_id !== projectId) throw new Error("Cycle not found in this project.");
  return data;
}

export async function addCycle(path: string, values: CycleValues) {
  const { data } = await api.post<Cycle>(`${path}/cycles/`, values);
  return data;
}

export async function updateCycle(path: string, id: string, values: CycleValues) {
  const { data } = await api.patch<Cycle>(cycleUrl(path, id), values);
  return data;
}

export async function deleteCycle(path: string, id: string) {
  await api.delete(cycleUrl(path, id));
}

export async function getProjectIssues(path: string, cycle: string | undefined, signal?: AbortSignal) {
  const issues: CycleIssue[] = [];
  let cursor: string | null = null;

  do {
    const { data }: { data: IssuePage } = await api.get<IssuePage>(`${path}/issues/`, {
      params: { cycle, cursor: cursor ?? undefined, limit: 100 },
      signal,
    });
    issues.push(...data.data);
    cursor = data.next_cursor;
  } while (cursor);

  return issues;
}

export async function addCycleIssues(path: string, id: string, issueIds: string[]) {
  await api.post(`${cycleUrl(path, id)}/issues`, { issue_ids: issueIds });
}

export async function removeCycleIssue(path: string, id: string, issueId: string) {
  await api.delete(`${cycleUrl(path, id)}/issues/${encodeURIComponent(issueId)}`);
}
