"use client";

import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { getProjectLabels } from "@/features/labels/api";
import type { WorkspaceMember } from "@/features/members/api";
import { getProjectStates } from "@/features/states/api";
import { getRequestError } from "@/shared/api/workspaceApi";
import { useIssueActivity } from "./api";
import type { IssueActivityPage } from "./types";

type ActivityEvent = IssueActivityPage["data"][number];

const descriptions: Record<string, string> = {
    "issue.created": "created this issue",
    "issue.deleted": "deleted this issue",
    "comment.created": "added a comment",
    "comment.updated": "edited a comment",
    "comment.deleted": "deleted a comment",
};

const fieldNames: Record<string, string> = {
    title: "the title",
    description: "the description",
    state_id: "the status",
    priority: "the priority",
    parent_id: "the parent issue",
    start_date: "the start date",
    due_date: "the due date",
    estimate_points: "the estimate",
};

function formatDate(value: string | null) {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date.toLocaleDateString(undefined, { dateStyle: "medium", timeZone: "UTC" });
}

function describeActivity(
    event: ActivityEvent,
    names: { states: Map<string, string>; labels: Map<string, string>; members: Map<string, string> },
): { text: string; detail?: string } {
    const { action, field, old_value: previous, new_value: next } = event;

    if (action === "issue.updated") {
        const text = field && fieldNames[field] ? `changed ${fieldNames[field]}` : "updated this issue";
        if (field === "state_id") {
            const before = previous ? names.states.get(previous) : undefined;
            const after = next ? names.states.get(next) : undefined;
            return {
                text,
                detail: before || after ? `${before ?? "Previous status"} → ${after ?? "Unknown status"}` : undefined,
            };
        }
        if (field === "start_date" || field === "due_date") {
            return { text, detail: `${formatDate(previous) ?? "None"} → ${formatDate(next) ?? "None"}` };
        }
        if (field === "priority") {
            const priority = (value: string | null) => value ? value[0].toUpperCase() + value.slice(1) : "None";
            return { text, detail: `${priority(previous)} → ${priority(next)}` };
        }
        if (field === "title" || field === "estimate_points") {
            return { text, detail: `${previous ?? "None"} → ${next ?? "None"}` };
        }
        return { text };
    }

    if (action === "issue.assignee_added" || action === "issue.assignee_removed") {
        const name = names.members.get(next ?? previous ?? "");
        if (action === "issue.assignee_added") {
            return { text: name ? `assigned this issue to ${name}` : "added an assignee" };
        }
        return { text: name ? `removed ${name} as an assignee` : "removed an assignee" };
    }
    if (action === "issue.label_added" || action === "issue.label_removed") {
        const text = action === "issue.label_added" ? "added a label" : "removed a label";
        return { text, detail: names.labels.get(next ?? previous ?? "") };
    }
    if (action === "issue.attachment_added" || action === "issue.attachment_removed") {
        const text = action === "issue.attachment_added" ? "added an attachment" : "removed an attachment";
        return { text, detail: next ?? previous ?? undefined };
    }
    return { text: descriptions[action] ?? "updated this issue" };
}

export default function IssueActivity({
    path,
    projectPath,
    workspaceMembers,
}: {
    path: string;
    projectPath: string;
    workspaceMembers: WorkspaceMember[];
}) {
    const activity = useIssueActivity(path);
    const events = activity.data?.data.slice(0, 6) ?? [];
    const states = useQuery({
        queryKey: ["project-states", projectPath],
        queryFn: ({ signal }) => getProjectStates(projectPath, signal),
        enabled: events.some((event) => event.field === "state_id"),
        retry: false,
    });
    const labels = useQuery({
        queryKey: ["project-labels", projectPath],
        queryFn: ({ signal }) => getProjectLabels(projectPath, signal),
        enabled: events.some((event) => event.field === "label"),
        retry: false,
    });
    const names = {
        states: new Map(states.data?.map((state) => [state.id, state.name])),
        labels: new Map(labels.data?.map((label) => [label.id, label.name])),
        members: new Map(workspaceMembers.map((member) => [member.user_id, member.user.display_name])),
    };

    return (
        <section className="space-y-3 rounded-lg border bg-card p-4">
            <h2 className="font-semibold">Recent activity</h2>
            {activity.isPending && <p role="status" className="text-sm">Loading activity…</p>}
            {activity.error && <p role="alert" className="text-sm text-destructive">{getRequestError(activity.error)}</p>}
            {activity.isLoadingError && (
                <Button type="button" size="sm" variant="outline" onClick={() => void activity.refetch()}>Retry</Button>
            )}
            {activity.data && events.length === 0 && <p className="text-sm text-muted-foreground">No activity yet.</p>}
            {events.length > 0 && (
                <ol className="divide-y">
                    {events.map((event) => {
                        const { text, detail } = describeActivity(event, names);
                        return (
                            <li key={event.id} className="space-y-1 py-2 text-sm wrap-anywhere">
                                <p><strong>{event.actor.display_name}</strong> {text}</p>
                                {detail && <p className="line-clamp-2 text-xs text-muted-foreground">{detail}</p>}
                                <time dateTime={event.created_at} className="text-xs text-muted-foreground">
                                    {new Date(event.created_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                                </time>
                            </li>
                        );
                    })}
                </ol>
            )}
        </section>
    );
}
