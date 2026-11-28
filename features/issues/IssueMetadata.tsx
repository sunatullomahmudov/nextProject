"use client";

import { useQuery } from "@tanstack/react-query";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { getProjectLabels } from "@/features/labels/api";
import type { WorkspaceMember } from "@/features/members/api";
import { getProjectStates } from "@/features/states/api";
import { getRequestError } from "@/shared/api/workspaceApi";
import Link from "next/link";
import { useIssueMetadata, useIssueMetadataIds } from "./api";
import type { Issue } from "./types";

interface MetadataOption {
    id: string;
    name: string;
}

function mergeOptions(known: MetadataOption[], resolvedIds: string[], options: MetadataOption[]) {
    const byId = new Map(known.map((item) => [item.id, item]));
    for (const option of options) {
        if (resolvedIds.includes(option.id) && !byId.has(option.id)) byId.set(option.id, option);
    }
    return [...byId.values()];
}

export default function IssueMetadata({
    workspaceSlug,
    projectPath,
    issue,
    workspaceMembers,
    workspaceMembersLoading,
    canAssign,
    canEdit,
}: {
    workspaceSlug: string;
    projectPath: string;
    issue: Issue;
    workspaceMembers: WorkspaceMember[];
    workspaceMembersLoading: boolean;
    canAssign: boolean;
    canEdit: boolean;
}) {
    const mutation = useIssueMetadata(workspaceSlug, issue.project_id, issue.id);
    const labels = useQuery({
        queryKey: ["project-labels", projectPath],
        queryFn: ({ signal }) => getProjectLabels(projectPath, signal),
        retry: false,
    });
    const states = useQuery({
        queryKey: ["project-states", projectPath],
        queryFn: ({ signal }) => getProjectStates(projectPath, signal),
        retry: false,
    });
    const status = states.data?.find((state) => state.id === issue.state_id);
    const assigneeOptions = workspaceMembers.map((member) => ({ id: member.user_id, name: member.user.display_name }));
    const labelOptions = labels.data ?? [];
    const assignees = issue.assignees ?? [];
    const issueLabels = issue.labels ?? [];
    const directAssignees = assignees.flatMap((item) => {
        const id = item.user_id || item.user?.id;
        if (typeof id !== "string" || !id) return [];
        const name = item.user?.display_name ?? assigneeOptions.find((option) => option.id === id)?.name ?? "Workspace member";
        return [{ id, name }];
    });
    const directLabels = issueLabels.flatMap((item) => {
        const id = item.label_id || item.label?.id;
        if (typeof id !== "string" || !id) return [];
        const name = item.label?.name ?? labelOptions.find((option) => option.id === id)?.name ?? "Label";
        return [{ id, name }];
    });
    const assigneeLookup = useIssueMetadataIds(
        workspaceSlug, issue, "assignee",
        assigneeOptions.filter((option) => !directAssignees.some((item) => item.id === option.id)).map((option) => option.id),
        assignees.length - directAssignees.length,
    );
    const labelLookup = useIssueMetadataIds(
        workspaceSlug, issue, "label",
        labelOptions.filter((option) => !directLabels.some((item) => item.id === option.id)).map((option) => option.id),
        issueLabels.length - directLabels.length,
    );
    const fields = [
        {
            kind: "assignees",
            title: "Assignees",
            editable: canAssign,
            optionQuery: undefined,
            loadingOptions: workspaceMembersLoading,
            lookup: assigneeLookup,
            expectedCount: assignees.length,
            current: mergeOptions(directAssignees, assigneeLookup.data ?? [], assigneeOptions),
            options: assigneeOptions,
        },
        {
            kind: "labels",
            title: "Labels",
            editable: canEdit,
            optionQuery: labels,
            loadingOptions: labels.isPending,
            lookup: labelLookup,
            expectedCount: issueLabels.length,
            current: mergeOptions(directLabels, labelLookup.data ?? [], labelOptions),
            options: labelOptions,
        },
    ] as const;

    function handleAdd(event: FormEvent<HTMLFormElement>, kind: "assignees" | "labels") {
        event.preventDefault();
        const form = event.currentTarget;
        const id = new FormData(form).get("id");
        if (typeof id !== "string" || !id || mutation.isPending) return;
        const field = fields.find((item) => item.kind === kind);
        if (!field?.editable || !field.options.some((option) => option.id === id)
            || field.current.some((item) => item.id === id)) return;
        mutation.mutate({ kind, id }, { onSuccess: () => form.reset() });
    }

    return (
        <section className="space-y-4 rounded-lg border bg-card p-4">
            <dl className="grid grid-cols-2 gap-3 text-sm">
                <div><dt className="text-muted-foreground">Status</dt><dd>{status?.name ?? "—"}</dd></div>
                <div><dt className="text-muted-foreground">Priority</dt><dd className="capitalize">{issue.priority || "None"}</dd></div>
                {issue.start_date && <div><dt className="text-muted-foreground">Start date</dt><dd>{issue.start_date.slice(0, 10)}</dd></div>}
                {issue.due_date && <div><dt className="text-muted-foreground">Due date</dt><dd>{issue.due_date.slice(0, 10)}</dd></div>}
                {issue.estimate_points !== null && issue.estimate_points !== undefined && (
                    <div><dt className="text-muted-foreground">Estimate points</dt><dd>{issue.estimate_points}</dd></div>
                )}
                {issue.parent_id && (
                    <div>
                        <dt className="text-muted-foreground">Parent issue</dt>
                        <dd><Link href={`${projectPath}/issues/${encodeURIComponent(issue.parent_id)}`} className="underline">Open parent</Link></dd>
                    </div>
                )}
            </dl>
            {fields.map(({ kind, title, current, options, editable, optionQuery, loadingOptions, lookup, expectedCount }) => {
                const available = options.filter((option) => !current.some((item) => item.id === option.id));
                const unresolved = current.length < expectedCount;
                const loading = loadingOptions || lookup.isFetching;

                return (
                    <div key={kind} className="space-y-2">
                        <h2 className="font-semibold">{title}</h2>
                        {current.length === 0 && expectedCount === 0 && <p className="text-sm text-muted-foreground">None</p>}
                        {current.length > 0 && (
                            <ul className="flex flex-wrap gap-2">
                                {current.map((item) => (
                                    <li key={item.id} className="flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-sm">
                                        {item.name}
                                        {editable && (
                                            <Button
                                                type="button" size="sm" variant="ghost"
                                                aria-label={`Remove ${item.name}`}
                                                disabled={mutation.isPending || lookup.isFetching}
                                                onClick={() => mutation.mutate({ kind, id: item.id, remove: true })}
                                            >
                                                ×
                                            </Button>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        )}
                        {unresolved && (
                            <p role="status" className="text-sm text-muted-foreground">
                                {loading ? `Loading ${title.toLowerCase()}…` : `Some ${title.toLowerCase()} could not be identified.`}
                            </p>
                        )}
                        {optionQuery?.isError && (
                            <Button type="button" size="sm" variant="outline" onClick={() => void optionQuery.refetch()}>
                                Retry loading {title.toLowerCase()}
                            </Button>
                        )}
                        {lookup.isError && (
                            <Button type="button" size="sm" variant="outline" onClick={() => void lookup.refetch()}>
                                Retry finding {title.toLowerCase()}
                            </Button>
                        )}
                        {kind === "assignees" && editable && !loading && !unresolved && available.length === 0 && (
                            <p className="text-sm text-muted-foreground">All workspace members are already assigned.</p>
                        )}
                        {editable && !loading && !lookup.isError && available.length > 0 && (
                            <form onSubmit={(event) => handleAdd(event, kind)} className="flex flex-wrap items-center gap-2">
                                <select
                                    name="id" aria-label={title} required defaultValue=""
                                    className="rounded-md border bg-background px-2 py-1 text-sm"
                                    disabled={mutation.isPending}
                                >
                                    <option value="" disabled>Select {kind === "assignees" ? "an assignee" : "a label"}</option>
                                    {available.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                                </select>
                                <Button type="submit" size="sm" disabled={mutation.isPending}>Add</Button>
                            </form>
                        )}
                    </div>
                );
            })}
            {mutation.error && <p role="alert" className="text-sm text-destructive">{getRequestError(mutation.error)}</p>}
        </section>
    );
}
