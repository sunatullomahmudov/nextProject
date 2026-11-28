export interface WorkspaceForm {
  name: string;
  slug: string;
}

export interface Workspace extends WorkspaceForm {
  id: string;
}

export interface WorkspaceDetails extends Workspace {
  owner_id: string;
}
