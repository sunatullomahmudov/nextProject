import type { ProjectProgress } from "@/features/projects/ProgressBar";

export const moduleStatuses = {
  backlog: "Backlog",
  in_progress: "In progress",
  paused: "Paused",
  completed: "Completed",
  cancelled: "Cancelled",
};

type ModuleStatus = keyof typeof moduleStatuses;

export interface Module {
  id: string;
  project_id: string;
  name: string;
  description: string | null;
  status: ModuleStatus;
  lead_id: string | null;
  start_date: string | null;
  target_date: string | null;
}

export interface ModuleDetails extends Module {
  progress: ProjectProgress;
}

export interface ModuleForm {
  name: string;
  description: string;
  status: ModuleStatus;
  lead_id: string;
  start_date: string;
  target_date: string;
}
