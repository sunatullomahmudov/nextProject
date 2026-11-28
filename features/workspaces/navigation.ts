export const workspaceSections = {
  overview: { label: "Overview", path: "" },
  projects: { label: "Projects", path: "/projects" },
  issues: { label: "Issues", path: "/projects?scope=all" },
  "my-issues": { label: "My issues", path: "/projects?scope=mine" },
  notifications: { label: "Notifications", path: "/notifications" },
  members: { label: "Members", path: "/members" },
  settings: { label: "Workspace settings", path: "/settings" },
} as const;

export type WorkspaceSection = keyof typeof workspaceSections;

export function getWorkspaceSection(value: string | string[] | null | undefined): WorkspaceSection | undefined {
  if (typeof value === "string" && Object.hasOwn(workspaceSections, value)) {
    return value as WorkspaceSection;
  }
}

export function workspaceSectionHref(slug: string, section: WorkspaceSection) {
  return `/workspaces/${encodeURIComponent(slug)}${workspaceSections[section].path}`;
}
