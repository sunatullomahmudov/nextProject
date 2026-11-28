"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { getRequestError } from "@/shared/api/workspaceApi";
import { useIssueAttachmentMutation, useIssueSection } from "./api";
import type { IssueAttachment } from "./types";

export default function IssueAttachments({
    path, projectPath, userId, canWrite, isAdmin,
}: {
    path: string; projectPath: string; userId?: string; canWrite: boolean; isAdmin: boolean;
}) {
    const attachments = useIssueSection<IssueAttachment[]>(path, "attachments");
    const mutation = useIssueAttachmentMutation(path, projectPath);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        const file = new FormData(form).get("file");
        if (!canWrite || !(file instanceof File) || mutation.isPending) return;
        mutation.mutate({ file }, { onSuccess: () => form.reset() });
    }

    return (
        <section className="space-y-3 rounded-lg border bg-card p-4">
            <h2 className="font-semibold">Attachments</h2>
            {attachments.isPending && <p role="status" className="text-sm">Loading attachments…</p>}
            {attachments.error && (
                <div role="alert" className="space-y-2 text-sm text-destructive">
                    <p>{getRequestError(attachments.error)}</p>
                    <Button type="button" size="sm" variant="outline" onClick={() => void attachments.refetch()}>Retry</Button>
                </div>
            )}
            {attachments.data?.length === 0 && <p className="text-sm text-muted-foreground">No attachments yet.</p>}
            <ul className="divide-y">
                {attachments.data?.map((attachment) => (
                    <li key={attachment.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                        <div className="wrap-anywhere">
                            <a href={attachment.download_url} download={attachment.file_name} target="_blank" rel="noopener noreferrer" className="font-medium underline">
                                {attachment.file_name}
                            </a>
                            <span className="ml-2 text-xs text-muted-foreground">{attachment.file_size.toLocaleString()} bytes</span>
                        </div>
                        {canWrite && (isAdmin || attachment.uploaded_by_id === userId) && (
                            <Button type="button" size="sm" variant="ghost" disabled={mutation.isPending} onClick={() => {
                                if (window.confirm(`Delete “${attachment.file_name}”?`)) {
                                    mutation.mutate({ removeId: attachment.id });
                                }
                            }}>
                                Delete
                            </Button>
                        )}
                    </li>
                ))}
            </ul>
            {mutation.error && <p role="alert" className="text-sm text-destructive">{getRequestError(mutation.error)}</p>}
            {canWrite && (
                <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-2">
                    <label className="space-y-1 text-sm">
                        <span>Choose a file</span>
                        <input
                            type="file" name="file" required disabled={mutation.isPending}
                            className="block w-full text-sm file:mr-2 file:rounded-md file:border file:px-2 file:py-1"
                        />
                    </label>
                    <Button type="submit" disabled={mutation.isPending}>
                        {mutation.isPending && mutation.variables && "file" in mutation.variables ? "Uploading…" : "Upload file"}
                    </Button>
                </form>
            )}
        </section>
    );
}
