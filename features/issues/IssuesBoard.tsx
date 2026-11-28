"use client";

import { useQuery } from "@tanstack/react-query";
import { GripVertical } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type DragEvent } from "react";
import { Button } from "@/components/ui/button";
import type { Cycle } from "@/features/cycles/types";
import { getProjectLabels, type ProjectLabel } from "@/features/labels/api";
import type { Module } from "@/features/modules/types";
import { getProject } from "@/features/projects/settingsApi";
import { getProjectStates } from "@/features/states/api";
import { api } from "@/shared/api/client";
import { getRequestError } from "@/shared/api/workspaceApi";
import { useAssignedIssueIds, useIssues, useUpdateIssueState } from "./api";
import CreateIssueForm from "./CreateIssuesForm";
import IssueBoardToolbar, { type IssueScope, type IssueView } from "./IssueBoardToolbar";
import type { Issue, IssueFilters } from "./types";
import useIssueAccess from "./useIssueAccess";

const ISSUE_DRAG_TYPE = "application/x-project-issue";

interface IssuesBoardProps {
    workspaceSlug: string;
    projectId: string;
}

function IssueCardLink({
    issue,
    projectPath,
    identifier,
    labels,
    assignees,
    scope,
    status,
}: {
    issue: Issue;
    projectPath: string;
    identifier: string;
    labels: Map<string, ProjectLabel>;
    assignees: Map<string, string>;
    scope: IssueScope;
    status?: string;
}) {
    const issueLabels = (issue.labels ?? []).flatMap((item) => {
        const label = item.label ?? labels.get(item.label_id);
        return label ? [label] : [];
    });
    const names = (issue.assignees ?? []).flatMap((item) => {
        const name = item.user?.display_name ?? assignees.get(item.user_id);
        return name ? [name] : [];
    });

    return (
        <Link
            href={`${projectPath}/issues/${encodeURIComponent(issue.id)}${scope === "mine" ? "?scope=mine" : ""}`}
            draggable={false}
            className="block rounded-md p-3 hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-ring"
        >
            <span className="block font-mono text-xs text-muted-foreground">{identifier}{issue.sequence_id}</span>
            <span className="text-sm font-medium">{issue.title}</span>
            <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                {status && <span className="rounded bg-muted px-1.5">{status}   </span>}
                {issue.priority && issue.priority !== "none" && (
                    <span className="rounded bg-muted px-1.5 capitalize">{issue.priority}asdasdasd</span>
                )}
                {issueLabels.map((label) => (
                    <span key={label.id} className="inline-flex items-center gap-1 rounded bg-muted px-1.5">
                        <span className="size-2 rounded-full" style={{ backgroundColor: label.color }} aria-hidden="true" />
                        {label.name}
                    </span>
                ))}
                {names.length > 0 && <span className="text-muted-foreground">{names.join(", ")}</span>}
            </span>
        </Link>
    );
}

export default function IssuesBoard({
    workspaceSlug,
    projectId,
}: IssuesBoardProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const scope: IssueScope = searchParams.get("scope") === "mine" ? "mine" : "all";
    const [view, setView] = useState<IssueView>("board");
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [filters, setFilters] = useState<IssueFilters>({});
    const [draggedIssueId, setDraggedIssueId] = useState<string>();
    const workspace = encodeURIComponent(workspaceSlug);
    const project = encodeURIComponent(projectId);
    const projectPath = `/workspaces/${workspace}/projects/${project}`;

    function changeScope(nextScope: IssueScope) {
        if (scope === nextScope) return;

        const params = new URLSearchParams(searchParams.toString());
        if (nextScope === "mine") params.set("scope", "mine");
        else params.delete("scope");
        const query = params.toString();
        router.replace(`${projectPath}/issues${query ? `?${query}` : ""}`, { scroll: false });
    }

    const { profile, userId, membership: workspaceMembers, member, isAdmin, canEdit } = useIssueAccess(workspaceSlug);
    const updateState = useUpdateIssueState(workspaceSlug, projectId);
    const refetchInterval = draggedIssueId || updateState.isPending ? false : 5_000;
    const issuesQuery = useIssues(workspaceSlug, projectId, {
        ...filters,
        search: debouncedSearch || undefined,
        assignee: scope === "mine" ? userId : filters.assignee,
    }, { enabled: scope === "all" || Boolean(userId), refetchInterval });
    const assignedIssues = useAssignedIssueIds(workspaceSlug, projectId, userId, {
        enabled: scope === "all" && member?.role === "member",
        refetchInterval,
    });

    const statesQuery = useQuery({
        queryKey: ["project-states", projectPath],
        queryFn: ({ signal }) => getProjectStates(projectPath, signal),
    });
    const projectQuery = useQuery({
        queryKey: ["project", projectPath],
        queryFn: ({ signal }) => getProject(projectPath, signal),
        retry: false,
    });
    const labelsQuery = useQuery({
        queryKey: ["project-labels", projectPath],
        queryFn: ({ signal }) => getProjectLabels(projectPath, signal),
        retry: false,
    });
    const cyclesQuery = useQuery({
        queryKey: ["cycles", projectPath],
        queryFn: async ({ signal }) => (await api.get<Cycle[]>(`${projectPath}/cycles/`, { signal })).data,
        retry: false,
    });
    const modulesQuery = useQuery({
        queryKey: ["modules", projectPath],
        queryFn: async ({ signal }) => (await api.get<Module[]>(`${projectPath}/modules/`, { signal })).data,
        retry: false,
    });

    useEffect(() => {
        const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 250);
        return () => window.clearTimeout(timer);
    }, [search]);

    const loadedIssues = issuesQuery.data?.pages.flatMap((page) => page.data) ?? [];
    const issues = filters.state
        ? loadedIssues.filter((issue) => issue.state_id === filters.state)
        : loadedIssues;
    const states = [...(statesQuery.data ?? [])].sort((a, b) => a.order - b.order);
    const stateIds = new Set(states.map((state) => state.id));
    const labels = labelsQuery.data ?? [];
    const members = workspaceMembers.data ?? [];
    const assignment = isAdmin
        ? { kind: "workspace" as const, members }
        : member?.role === "member"
            ? { kind: "self" as const, member }
            : undefined;
    const labelMap = new Map(labels.map((label) => [label.id, label]));
    const assigneeMap = new Map(members.map((member) => [member.user_id, member.user.display_name]));
    const identifier = projectQuery.data ? `${projectQuery.data.identifier}-` : "#";
    const filtersUnavailable = labelsQuery.isError || cyclesQuery.isError || modulesQuery.isError;

    const columns = states.filter((state) => !filters.state || state.id === filters.state).map((state) => ({
        id: state.id,
        name: state.name,
        color: state.color,
        issues: issues.filter((issue) => issue.state_id === state.id),
    }));

    const issuesWithoutState = issues.filter(
        (issue) => !stateIds.has(issue.state_id),
    );

    if (issuesWithoutState.length > 0) {
        columns.push({
            id: "unknown-state",
            name: "Unknown status",
            color: "#a8a29e",
            issues: issuesWithoutState,
        });
    }

    function canMoveIssue(issue: Issue) {
        // The server's assignee filter identifies ownership even when response assignees are empty objects.
        return canEdit(issue, scope === "mine" || assignedIssues.data?.includes(issue.id) === true);
    }

    function moveIssue(issue: Issue, newStateId: string) {
        if (updateState.isPending || !stateIds.has(newStateId) || issue.state_id === newStateId || !canMoveIssue(issue)) return;
        updateState.mutate({ issueId: issue.id, newStateId });
    }

    function handleDragOver(event: DragEvent<HTMLElement>) {
        if (updateState.isPending || !event.dataTransfer.types.includes(ISSUE_DRAG_TYPE)) {
            return;
        }

        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
    }

    function handleDrop(event: DragEvent<HTMLElement>, newStateId: string) {
        if (!event.dataTransfer.types.includes(ISSUE_DRAG_TYPE)) return;
        event.preventDefault();

        const issueId = event.dataTransfer.getData(ISSUE_DRAG_TYPE);
        const issue = issues.find((item) => item.id === issueId);
        setDraggedIssueId(undefined);
        if (issue) moveIssue(issue, newStateId);
    }

    function renderIssue(issue: Issue, status?: string) {
        const canMove = canMoveIssue(issue);
        const draggable = view === "board" && canMove && !updateState.isPending;

        return (
            <li
                key={issue.id}
                draggable={draggable}
                onDragStart={draggable ? (event) => {
                    event.dataTransfer.setData(ISSUE_DRAG_TYPE, issue.id);
                    event.dataTransfer.effectAllowed = "move";
                    setDraggedIssueId(issue.id);
                } : undefined}
                onDragEnd={draggable ? () => setDraggedIssueId(undefined) : undefined}
                className={draggable ? "cursor-grab rounded-md border bg-card" : "rounded-md border bg-card"}
            >
                <div className="flex items-start gap-1">
                    <div className="min-w-0 flex-1">
                        <IssueCardLink
                            issue={issue}
                            projectPath={projectPath}
                            identifier={identifier}
                            labels={labelMap}
                            assignees={assigneeMap}
                            scope={scope}
                            status={status}
                        />
                    </div>
                    {draggable && (
                        <span
                            draggable
                            aria-hidden="true"
                            title="Drag card"
                            className="mr-2 mt-2 inline-flex size-8 shrink-0 cursor-grab items-center justify-center rounded-md border bg-muted/50 text-muted-foreground hover:bg-muted active:cursor-grabbing"
                        >
                            <GripVertical size={17} />
                        </span>
                    )}
                </div>
                {canMove && states.length > 0 && (
                    <label className="flex flex-wrap items-center gap-2 px-3 pb-3 text-xs text-muted-foreground">
                        <span>Move to</span>
                        <select
                            aria-label={`Status for ${issue.title}`}
                            className="rounded-md border bg-background px-2 py-1 text-foreground"
                            disabled={updateState.isPending}
                            value={stateIds.has(issue.state_id) ? issue.state_id : ""}
                            onChange={(event) => moveIssue(issue, event.target.value)}
                        >
                            {!stateIds.has(issue.state_id) && <option value="" disabled>Unknown status</option>}
                            {states.map((state) => (
                                <option key={state.id} value={state.id}>{state.name}</option>
                            ))}
                        </select>
                    </label>
                )}
            </li>
        );
    }

    const needsProfile = scope === "mine" && !userId;
    const loadError = statesQuery.error || (needsProfile ? profile.error : issuesQuery.error);
    const showBoard = !needsProfile && issuesQuery.data && statesQuery.data;

    return (
        <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground" aria-live="polite">
                    {showBoard && `${issues.length} work item${issues.length === 1 ? "" : "s"}${issuesQuery.hasNextPage ? " loaded" : ""}`}
                </p>
                {assignment && (
                    <CreateIssueForm
                        workspaceSlug={workspaceSlug}
                        projectId={projectId}
                        states={states}
                        assignment={assignment}
                        labels={labels}
                        projectIdentifier={identifier}
                    />
                )}
            </div>
            <IssueBoardToolbar
                scope={scope}
                onScopeChange={changeScope}
                view={view}
                onViewChange={setView}
                search={search}
                onSearchChange={setSearch}
                filters={filters}
                onFiltersChange={setFilters}
                states={states}
                assignees={members.map((member) => ({ id: member.user_id, name: member.user.display_name }))}
                labels={labels}
                cycles={cyclesQuery.data ?? []}
                modules={modulesQuery.data ?? []}
            />
            {filtersUnavailable && (
                <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground" role="status">
                    Some filter options could not be loaded.
                    <Button type="button" variant="outline" size="sm" onClick={() => {
                        if (labelsQuery.isError) void labelsQuery.refetch();
                        if (cyclesQuery.isError) void cyclesQuery.refetch();
                        if (modulesQuery.isError) void modulesQuery.refetch();
                    }}>
                        Retry filters
                    </Button>
                </div>
            )}
            {workspaceMembers.isError && (
                <div className="flex flex-wrap items-center gap-2 text-sm text-destructive" role="alert">
                    Could not load workspace members. Assignment and move controls are unavailable.
                    <Button type="button" variant="outline" size="sm" onClick={() => void workspaceMembers.refetch()}>
                        Retry
                    </Button>
                </div>
            )}

            {updateState.error && (
                <p role="alert" className="text-sm text-destructive">{getRequestError(updateState.error)}</p>
            )}
            {scope === "all" && member?.role === "member" && assignedIssues.isError && (
                <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-destructive">
                    Could not check assigned work items.
                    <Button type="button" variant="outline" size="sm" onClick={() => void assignedIssues.refetch()}>
                        Retry
                    </Button>
                </div>
            )}
            {loadError && !issuesQuery.isFetchNextPageError && (
                <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-destructive">
                    {getRequestError(loadError)}
                    <Button type="button" variant="outline" size="sm" onClick={() => {
                        if (statesQuery.isError) void statesQuery.refetch();
                        if (needsProfile) void profile.refetch();
                        else if (issuesQuery.isError) void issuesQuery.refetch();
                    }}>
                        Retry
                    </Button>
                </div>
            )}
            {!showBoard && !loadError && (
                <p role="status">{needsProfile ? "Loading your profile…" : "Loading work items…"}</p>
            )}
            {showBoard && view === "list" && (
                issues.length > 0 ? (
                    <ul className="space-y-2 wrap-anywhere">
                        {issues.map((issue) => renderIssue(
                            issue,
                            states.find((state) => state.id === issue.state_id)?.name ?? "Unknown status",
                        ))}
                    </ul>
                ) : <p className="text-sm text-muted-foreground">No matching work items.</p>
            )}
            {showBoard && view === "board" && (
                columns.length > 0 ? (
                    <div className="flex flex-wrap gap-4">
                        {columns.map((column) => {
                            const canDrop = stateIds.has(column.id);
                            return (
                                <section
                                    key={column.id}
                                    className="grow basis-full rounded-lg border bg-muted/30 p-3 wrap-anywhere sm:basis-60"
                                    onDragOver={canDrop ? handleDragOver : undefined}
                                    onDrop={canDrop ? (event) => handleDrop(event, column.id) : undefined}
                                >
                                    <h2 className="mb-3 flex items-center gap-2 font-semibold">
                                        <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: column.color }} />
                                        {column.name}
                                        <span className="text-sm font-normal text-muted-foreground">({column.issues.length})</span>
                                    </h2>
                                    {column.issues.length > 0 ? (
                                        <ul className="space-y-2">{column.issues.map((issue) => renderIssue(issue))}</ul>
                                    ) : <p className="text-sm text-muted-foreground">No work items</p>}
                                </section>
                            );
                        })}
                    </div>
                ) : <p className="text-sm text-muted-foreground">
                    {states.length === 0 ? "No statuses configured for this project." : "No matching status."}
                </p>
            )}
            {showBoard && issuesQuery.hasNextPage && (
                <div className="flex flex-wrap items-center gap-3">
                    <Button type="button" variant="outline" disabled={issuesQuery.isFetching || updateState.isPending} onClick={() => void issuesQuery.fetchNextPage()}>
                        {issuesQuery.isFetchingNextPage ? "Loading…" : issuesQuery.isFetchNextPageError ? "Retry loading more" : "Load more"}
                    </Button>
                    {issuesQuery.isFetchNextPageError && <p role="alert" className="text-sm text-destructive">Could not load more work items.</p>}
                </div>
            )}
        </div>
    );
}
