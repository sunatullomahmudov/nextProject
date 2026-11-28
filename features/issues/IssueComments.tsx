"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { getRequestError } from "@/shared/api/workspaceApi";
import { useIssueCommentMutation, useIssueSection } from "./api";
import type { IssueComment } from "./types";

export default function IssueComments({
    path, userId, canWrite, isAdmin,
}: {
    path: string; userId?: string; canWrite: boolean; isAdmin: boolean;
}) {
    const comments = useIssueSection<IssueComment[]>(path, "comments");
    const mutation = useIssueCommentMutation(path);
    const [draft, setDraft] = useState("");
    const [target, setTarget] = useState<{ kind: "edit" | "reply"; comment: IssueComment }>();
    const input = useRef<HTMLTextAreaElement>(null);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const body = draft.trim();
        if (!canWrite || !body || mutation.isPending) return;
        mutation.mutate(
            target?.kind === "edit"
                ? { kind: "edit", id: target.comment.id, body }
                : { kind: "add", body, parentId: target?.comment.id },
            { onSuccess: () => { setDraft(""); setTarget(undefined); } },
        );
    }

    function selectComment(kind: "edit" | "reply", comment: IssueComment) {
        setTarget({ kind, comment });
        setDraft(kind === "edit" ? comment.body : "");
        input.current?.focus();
    }

    const entries = comments.data ?? [];
    const authors = new Map(entries.map((comment) => [comment.id, comment.author.display_name]));

    return (
        <section className="space-y-3 rounded-lg border bg-card p-4">
            <h2 className="font-semibold">Comments</h2>
            {comments.isPending && <p role="status" className="text-sm">Loading comments…</p>}
            {comments.error && (
                <div role="alert" className="space-y-2 text-sm text-destructive">
                    <p>{getRequestError(comments.error)}</p>
                    <Button type="button" variant="outline" size="sm" onClick={() => void comments.refetch()}>Retry</Button>
                </div>
            )}
            {comments.data?.length === 0 && <p className="text-sm text-muted-foreground">No comments yet.</p>}
            <ul className="divide-y">
                {entries.map((comment) => (
                    <li key={comment.id} className="space-y-1 py-3 wrap-anywhere">
                        <div className="flex flex-wrap items-baseline gap-2 text-sm">
                            <strong>{comment.author.display_name}</strong>
                            <time dateTime={comment.created_at} className="text-xs text-muted-foreground">
                                {new Date(comment.created_at).toLocaleString()}
                            </time>
                        </div>
                        {comment.parent_comment_id && (
                            <p className="text-xs text-muted-foreground">
                                Reply to {authors.get(comment.parent_comment_id) ?? "another comment"}
                            </p>
                        )}
                        <p className={comment.deleted_at ? "text-sm italic text-muted-foreground" : "whitespace-pre-wrap text-sm"}>
                            {comment.deleted_at ? "Comment deleted." : comment.body}
                        </p>
                        {canWrite && !comment.deleted_at && (
                            <div className="flex flex-wrap gap-1">
                                <Button type="button" size="sm" variant="ghost" disabled={mutation.isPending} onClick={() => selectComment("reply", comment)}>
                                    Reply
                                </Button>
                                {(isAdmin || userId === comment.author_id) && (
                                    <>
                                        <Button type="button" size="sm" variant="ghost" disabled={mutation.isPending} onClick={() => selectComment("edit", comment)}>
                                            Edit
                                        </Button>
                                        <Button type="button" size="sm" variant="ghost" disabled={mutation.isPending} onClick={() => {
                                            if (window.confirm("Delete this comment?")) {
                                                mutation.mutate({ kind: "remove", id: comment.id }, {
                                                    onSuccess: () => {
                                                        if (target?.comment.id === comment.id) {
                                                            setTarget(undefined);
                                                            setDraft("");
                                                        }
                                                    },
                                                });
                                            }
                                        }}>
                                            Delete
                                        </Button>
                                    </>
                                )}
                            </div>
                        )}
                    </li>
                ))}
            </ul>
            {mutation.error && <p role="alert" className="text-sm text-destructive">{getRequestError(mutation.error)}</p>}
            {canWrite && (
                <form onSubmit={handleSubmit} className="space-y-2">
                    <label className="block text-sm font-medium">
                        {target?.kind === "edit" ? "Edit comment" : target?.kind === "reply" ? `Reply to ${target.comment.author.display_name}` : "Add comment"}
                        <textarea
                            ref={input} rows={3} required maxLength={50000} value={draft}
                            disabled={mutation.isPending}
                            onChange={(event) => setDraft(event.target.value)}
                            className="mt-1 block w-full rounded-md border bg-background px-3 py-2"
                        />
                    </label>
                    <div className="flex flex-wrap gap-2">
                        <Button type="submit" disabled={!draft.trim() || mutation.isPending}>
                            {target?.kind === "edit" ? "Save comment" : "Post comment"}
                        </Button>
                        {target && (
                            <Button type="button" variant="outline" disabled={mutation.isPending} onClick={() => { setTarget(undefined); setDraft(""); }}>
                                Cancel
                            </Button>
                        )}
                    </div>
                </form>
            )}
        </section>
    );
}
