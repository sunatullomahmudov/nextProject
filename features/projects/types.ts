export interface ProjectForm {
  name: string;
  identifier: string;
  description: string;
}

export interface Project {
  id: string;
  name: string;
  identifier: string;
  description: string | null;
  is_archived: boolean;
}
