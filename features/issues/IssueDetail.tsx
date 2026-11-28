"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { getRequestError } from "@/shared/api/workspaceApi";
import { issueEndpoint, useAssignedIssueIds, useDeleteIssue, useIssue, useUpdateIssue } from "./api";
import IssueActivity from "./IssueActivity";
import IssueAttachments from "./IssueAttachments";
import IssueComments from "./IssueComments";
import IssueMetadata from "./IssueMetadata";
import IssueRelations from "./IssueRelations";
import useIssueAccess from "./useIssueAccess";

interface IssueDetailProps {
    workspaceSlug: string;
    projectId: string;
    issueId: string;
}

export default function IssueDetail({
    workspaceSlug,
    projectId,
    issueId,
}: IssueDetailProps) {
    const router = useRouter();
    const scope = useSearchParams().get("scope");
    const [editOpen, setEditOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const { data: issue, isPending, error, refetch } = useIssue(workspaceSlug, projectId, issueId);
    const updateIssue = useUpdateIssue(workspaceSlug, projectId, issueId);
    const deleteIssue = useDeleteIssue(workspaceSlug, projectId, issueId);
    const access = useIssueAccess(workspaceSlug);
    const assignedIssues = useAssignedIssueIds(workspaceSlug, projectId, access.userId, {
        enabled: access.member?.role === "member",
    });
    const canEdit = Boolean(issue && access.canEdit(issue, assignedIssues.data?.includes(issueId)));
    const workspace = encodeURIComponent(workspaceSlug);
    const project = encodeURIComponent(projectId);
    const projectPath = `/workspaces/${workspace}/projects/${project}`;
    const boardPath = `${projectPath}/issues${scope === "mine" ? "?scope=mine" : ""}`;
    const path = issueEndpoint(workspaceSlug, projectId, issueId);

    function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        const title = String(formData.get("title") ?? "").trim();
        const description = String(formData.get("description") ?? "");

        if (!canEdit || !title || updateIssue.isPending) return;

        updateIssue.mutate(
            { title, description },
            { onSuccess: () => setEditOpen(false) },
        );
    }

    return (
        <section className="work-page space-y-4">
            <Link
                href={boardPath}
                className="inline-block text-sm text-muted-foreground hover:underline"
            >
                Back to work items
            </Link>

            {isPending && <p role="status">Loading work item…</p>}
            {!issue && error && (
                <div role="alert" className="space-y-2 text-sm text-destructive">
                    <p>{getRequestError(error)}</p>
                    <Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>Retry</Button>
                </div>
            )}

            {issue && !deleteIssue.isSuccess && (
                <>
                <article className="space-y-4 rounded-lg border bg-card p-4 wrap-anywhere sm:p-5">
                    <header className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                            <p className="font-mono text-sm text-muted-foreground">#{issue.sequence_id}</p>
                            <h1 className="page-title">{issue.title}</h1>
                        </div>
                        {canEdit && <Dialog
                            open={editOpen}
                            onOpenChange={(nextOpen) => {
                                if (updateIssue.isPending) return;
                                if (nextOpen) updateIssue.reset();
                                setEditOpen(nextOpen);
                            }}
                        >
                            <DialogTrigger render={<Button variant="outline" className="ml-auto" />}>
                                Edit issue
                            </DialogTrigger>
                            <DialogContent showCloseButton={false}>
                                <DialogHeader>
                                    <DialogTitle>Edit issue</DialogTitle>
                                </DialogHeader>
                                <form onSubmit={handleEditSubmit} className="space-y-4">
                                    <fieldset disabled={updateIssue.isPending} className="space-y-3">
                                        <label className="block">
                                            <span className="text-sm">Title</span>
                                            <input
                                                name="title"
                                                defaultValue={issue.title}
                                                required
                                                className="mt-1 block w-full rounded-md border px-3 py-2"
                                                onInput={(event) => {
                                                    const input = event.currentTarget;
                                                    input.setCustomValidity(
                                                        input.value.trim() ? "" : "Enter a title.",
                                                    );
                                                }}
                                            />
                                        </label>
                                        <label className="block">
                                            <span className="text-sm">Description</span>
                                            <textarea
                                                name="description"
                                                defaultValue={issue.description ?? ""}
                                                rows={4}
                                                className="mt-1 block w-full rounded-md border px-3 py-2"
                                            />
                                        </label>
                                    </fieldset>
                                    {updateIssue.error && (
                                        <p role="alert" className="text-sm text-destructive">
                                            {getRequestError(updateIssue.error)}
                                        </p>
                                    )}
                                    <DialogFooter>
                                        <DialogClose
                                            disabled={updateIssue.isPending}
                                            render={<Button type="button" variant="outline" />}
                                        >
                                            Cancel
                                        </DialogClose>
                                        <Button type="submit" disabled={updateIssue.isPending}>
                                            {updateIssue.isPending ? "Saving…" : "Save changes"}
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>}
                        {access.isAdmin && <Dialog
                            open={deleteOpen}
                            onOpenChange={(nextOpen) => {
                                if (deleteIssue.isPending || deleteIssue.isSuccess) return;
                                if (nextOpen) deleteIssue.reset();
                                setDeleteOpen(nextOpen);
                            }}
                        >
                            <DialogTrigger render={<Button variant="destructive" />}>
                                Delete issue
                            </DialogTrigger>
                            <DialogContent showCloseButton={false}>
                                <DialogHeader>
                                    <DialogTitle>Delete issue?</DialogTitle>
                                    <DialogDescription className="wrap-anywhere">
                                        This will remove “{issue.title}” from the project board.
                                    </DialogDescription>
                                </DialogHeader>
                                {deleteIssue.error && (
                                    <p role="alert" className="text-sm text-destructive">
                                        {getRequestError(deleteIssue.error)}
                                    </p>
                                )}
                                <DialogFooter>
                                    <DialogClose
                                        disabled={deleteIssue.isPending || deleteIssue.isSuccess}
                                        render={<Button type="button" variant="outline" />}
                                    >
                                        Cancel
                                    </DialogClose>
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        disabled={deleteIssue.isPending || deleteIssue.isSuccess}
                                        onClick={() => deleteIssue.mutate(undefined, {
                                            onSuccess: () => router.replace(boardPath),
                                        })}
                                    >
                                        {deleteIssue.isPending || deleteIssue.isSuccess ? "Deleting…" : "Delete issue"}
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>}
                    </header>
                    <div>
                        <h2 className="mb-1 font-semibold">Description</h2>
                        {issue.description?.trim() ? (
                            <p className="whitespace-pre-wrap text-sm">{issue.description}</p>
                        ) : (
                            <p className="text-sm text-muted-foreground">No description.</p>
                        )}
                    </div>
                </article>
                <div className="grid gap-4 lg:grid-cols-2">
                    <IssueMetadata
                        workspaceSlug={workspaceSlug}
                        projectPath={projectPath}
                        issue={issue}
                        workspaceMembers={access.membership.data ?? []}
                        workspaceMembersLoading={access.profile.isPending || access.membership.isLoading}
                        canAssign={access.isAdmin}
                        canEdit={canEdit}
                    />
                    <IssueRelations workspaceSlug={workspaceSlug} projectId={projectId} issueId={issueId} path={path} canEdit={canEdit} />
                    <IssueComments path={path} userId={access.userId} canWrite={access.canWrite} isAdmin={access.isAdmin} />
                    <div className="space-y-4">
                        <IssueAttachments path={path} projectPath={projectPath} userId={access.userId} canWrite={access.canWrite} isAdmin={access.isAdmin} />
                        <IssueActivity path={path} projectPath={projectPath} workspaceMembers={access.membership.data ?? []} />
                    </div>
                </div>
                </>
            )}
        </section>
    );
}
