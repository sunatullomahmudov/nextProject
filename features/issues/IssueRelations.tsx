"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { getProjects, getRequestError } from "@/shared/api/workspaceApi";
import { issueEndpoint, useIssueRelationMutation, useIssueSection, useIssues } from "./api";
import { relationNames, type IssueRelations as IssueRelationsData, type IssueRelationType } from "./types";

const relationTypes = Object.keys(relationNames) as IssueRelationType[];
const selectClass = "block w-full rounded-md border bg-background px-2 py-1.5 text-sm";

export default function IssueRelations({
    workspaceSlug, projectId, issueId, path, canEdit,
}: {
    workspaceSlug: string; projectId: string; issueId: string; path: string; canEdit: boolean;
}) {
    const [targetProject, setTargetProject] = useState(projectId);
    const [search, setSearch] = useState("");
    const [target, setTarget] = useState("");
    const relations = useIssueSection<IssueRelationsData>(path, "relations");
    const mutation = useIssueRelationMutation(path, workspaceSlug);
    const projects = useQuery({
        queryKey: ["projects", workspaceSlug],
        queryFn: ({ signal }) => getProjects(workspaceSlug, signal),
        enabled: canEdit,
    });
    const candidates = useIssues(workspaceSlug, targetProject, { search: search.trim() || undefined }, { enabled: canEdit });
    const available = candidates.data?.pages.flatMap((page) => page.data).filter((issue) => issue.id !== issueId) ?? [];
    const links = relationTypes.flatMap((type) => relations.data?.[type] ?? []);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        const value = new FormData(form).get("relation_type");
        const type = relationTypes.find((item) => item === value);
        if (!type || !target || !canEdit || mutation.isPending) return;
        mutation.mutate({ issueId: target, type }, { onSuccess: () => setTarget("") });
    }

    return (
        <section className="space-y-3 rounded-lg border bg-card p-4">
            <h2 className="font-semibold">Related issues</h2>
            {relations.isPending && <p role="status" className="text-sm">Loading related issues…</p>}
            {relations.error && (
                <div role="alert" className="space-y-2 text-sm text-destructive">
                    <p>{getRequestError(relations.error)}</p>
                    <Button type="button" size="sm" variant="outline" onClick={() => void relations.refetch()}>Retry</Button>
                </div>
            )}
            {relations.data && links.length === 0 && <p className="text-sm text-muted-foreground">No related issues.</p>}
            {links.length > 0 && (
                <ul className="divide-y">
                    {links.map((link) => (
                        <li key={link.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                            <div className="wrap-anywhere">
                                <span className="mr-2 text-muted-foreground">{relationNames[link.relation_type]}</span>
                                <Link href={issueEndpoint(workspaceSlug, link.related_issue.project_id, link.related_issue.id)} className="font-medium hover:underline">
                                    #{link.related_issue.sequence_id} {link.related_issue.title}
                                </Link>
                            </div>
                            {canEdit && (
                                <Button type="button" size="sm" variant="ghost" disabled={mutation.isPending} onClick={() => mutation.mutate({ removeId: link.id })}>
                                    Remove
                                </Button>
                            )}
                        </li>
                    ))}
                </ul>
            )}
            {canEdit && (
                <form onSubmit={handleSubmit} className="space-y-2">
                    <fieldset disabled={mutation.isPending} className="grid gap-2 sm:grid-cols-2">
                        <label className="space-y-1 text-sm">
                            <span>Relation</span>
                            <select name="relation_type" defaultValue="relates_to" className={selectClass}>
                                {relationTypes.map((type) => <option key={type} value={type}>{relationNames[type]}</option>)}
                            </select>
                        </label>
                        <label className="space-y-1 text-sm">
                            <span>Project</span>
                            <select value={targetProject} className={selectClass} onChange={(event) => {
                                setTargetProject(event.target.value);
                                setTarget("");
                                setSearch("");
                            }}>
                                <option value={projectId}>{projects.data?.find((item) => item.id === projectId)?.name ?? "Current project"}</option>
                                {projects.data?.filter((item) => item.id !== projectId).map((item) => (
                                    <option key={item.id} value={item.id}>{item.name}</option>
                                ))}
                            </select>
                        </label>
                        <label className="space-y-1 text-sm">
                            <span>Find work items</span>
                            <input type="search" value={search} className={selectClass} onChange={(event) => {
                                setSearch(event.target.value);
                                setTarget("");
                            }} />
                        </label>
                        <label className="space-y-1 text-sm">
                            <span>Related issue</span>
                            <select required value={target} className={selectClass} onChange={(event) => setTarget(event.target.value)}>
                                <option value="">{candidates.isPending ? "Loading…" : "Select an issue"}</option>
                                {available.map((issue) => (
                                    <option key={issue.id} value={issue.id}>#{issue.sequence_id} {issue.title}</option>
                                ))}
                            </select>
                        </label>
                    </fieldset>
                    {candidates.error && (
                        <p role="alert" className="text-sm text-destructive">{getRequestError(candidates.error)}</p>
                    )}
                    {mutation.error && <p role="alert" className="text-sm text-destructive">{getRequestError(mutation.error)}</p>}
                    <div className="flex flex-wrap gap-2">
                        <Button type="submit" disabled={!target || mutation.isPending}>Add relation</Button>
                        {candidates.hasNextPage && (
                            <Button type="button" variant="outline" disabled={candidates.isFetching} onClick={() => void candidates.fetchNextPage()}>
                                {candidates.isFetchingNextPage ? "Loading…" : "Load more issues"}
                            </Button>
                        )}
                    </div>
                </form>
            )}
        </section>
    );
}
