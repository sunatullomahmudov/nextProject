export interface ProjectProgress {
  total: number;
  backlog: number;
  unstarted: number;
  started: number;
  completed: number;
  cancelled: number;
  completion_percentage: number;
}

export default function ProgressBar({ progress }: { progress: ProjectProgress }) {
  const groups = [
    { name: "Backlog", count: progress.backlog, className: "bg-slate-400" },
    { name: "Unstarted", count: progress.unstarted, className: "bg-amber-500" },
    { name: "Started", count: progress.started, className: "bg-blue-500" },
    { name: "Completed", count: progress.completed, className: "bg-emerald-600" },
    { name: "Cancelled", count: progress.cancelled, className: "bg-red-500" },
  ];

  return (
    <div role="img" aria-label={groups.map((group) => `${group.name}: ${group.count}`).join(", ")} className="flex h-2.5 overflow-hidden rounded-full bg-muted">
      {progress.total > 0 && groups.map((group) => (
        <span key={group.name} className={group.className} style={{ width: `${(group.count / progress.total) * 100}%` }} />
      ))}
    </div>
  );
}
