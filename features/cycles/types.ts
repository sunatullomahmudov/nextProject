import type { ProjectProgress } from "@/features/projects/ProgressBar";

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

export interface CycleDetails extends Cycle {
  progress: ProjectProgress;
}
