import { api } from "@/shared/api/client";

export interface LabelForm {
  name: string;
  color: string;
}

export interface ProjectLabel extends LabelForm {
  id: string;
}

export async function getProjectLabels(path: string, signal?: AbortSignal) {
  const { data } = await api.get<ProjectLabel[]>(`${path}/labels/`, { signal });
  return data;
}

export async function addLabel(path: string, values: LabelForm) {
  await api.post(`${path}/labels/`, values);
}

export async function updateLabel(path: string, id: string, values: LabelForm) {
  await api.patch(`${path}/labels/${encodeURIComponent(id)}`, values);
}

export async function deleteLabel(path: string, id: string) {
  await api.delete(`${path}/labels/${encodeURIComponent(id)}`);
}
