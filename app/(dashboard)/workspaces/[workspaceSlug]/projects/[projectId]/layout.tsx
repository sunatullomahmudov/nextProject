import Link from "next/link";

const tabs = [
  { path: "issues", label: "Work items" },
  { path: "cycles", label: "Cycles" },
  { path: "modules", label: "Modules" },
  { path: "settings", label: "Settings" },
];

export default async function ProjectLayout({
  children,
  params,
}: LayoutProps<"/workspaces/[workspaceSlug]/projects/[projectId]">) {
  const { workspaceSlug, projectId } = await params;
  const projectPath = `/workspaces/${encodeURIComponent(workspaceSlug)}/projects/${encodeURIComponent(projectId)}`;

  return (
    <>
      <nav aria-label="Project" className="mb-6 flex flex-wrap gap-4 border-b border-current/15 pb-4">
        {tabs.map(({ path, label }) => (
          <Link key={path} href={`${projectPath}/${path}`} className="hover:underline">
            {label}
          </Link>
        ))}
      </nav>
      {children}
    </>
  );
}
