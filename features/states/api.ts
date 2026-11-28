import { api } from "@/shared/api/client";

export const stateGroups = ["backlog", "unstarted", "started", "completed", "cancelled"] as const;

export interface StateForm {
  name: string;
  color: string;
  group: (typeof stateGroups)[number];
  order: number;
  is_default: boolean;
}

export interface ProjectState extends StateForm {
  id: string;
}

export async function getProjectStates(path: string, signal?: AbortSignal) {
  const { data } = await api.get<ProjectState[]>(`${path}/states/`, { signal });
  return data;
}

export async function addState(path: string, values: StateForm) {
  await api.post(`${path}/states/`, values);
}

export async function updateState(path: string, id: string, values: Partial<StateForm>) {
  await api.patch(`${path}/states/${encodeURIComponent(id)}`, values);
}

export async function deleteState(path: string, id: string, transferId: string) {
  await api.delete(`${path}/states/${encodeURIComponent(id)}`, {
    data: transferId ? { transfer_to_state_id: transferId } : {},
  });
}
