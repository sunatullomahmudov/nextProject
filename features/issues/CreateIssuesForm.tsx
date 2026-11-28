"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import type { ProjectLabel } from "@/features/labels/api";
import type { WorkspaceMember } from "@/features/members/api";
import { toProjectDate } from "@/features/projects/formatProjectDates";
import useProjectIssues from "@/features/projects/useProjectIssues";
import type { ProjectState } from "@/features/states/api";
import { getRequestError } from "@/shared/api/workspaceApi";
import { useCreateIssue } from "./api";
import { issuePriorities } from "./types";

interface CreateIssueFormProps {
    workspaceSlug: string;
    projectId: string;
    states: ProjectState[];
    assignment: { kind: "workspace"; members: WorkspaceMember[] } | { kind: "self"; member: WorkspaceMember };
    labels: ProjectLabel[];
    projectIdentifier: string;
}

const fieldClass = "mt-1 block w-full rounded-md border bg-background px-3 py-2";

export default function CreateIssueForm({
    workspaceSlug,
    projectId,
    states,
    assignment,
    labels,
    projectIdentifier,
}: CreateIssueFormProps) {
    const [open, setOpen] = useState(false);
    const createIssue = useCreateIssue(workspaceSlug, projectId);
    const defaultState = states.find((state) => state.is_default) ?? states[0];
    const projectPath = `/workspaces/${encodeURIComponent(workspaceSlug)}/projects/${encodeURIComponent(projectId)}`;
    const parents = useProjectIssues(projectPath, "cycle", undefined, open);

    if (!defaultState) return null;

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const form = event.currentTarget;
        const formData = new FormData(form);
        const title = String(formData.get("title") ?? "").trim();
        const description = String(formData.get("description") ?? "").trim();
        const stateId = String(formData.get("state_id") ?? "");
        const priorityValue = formData.get("priority");
        const priority = issuePriorities.find((item) => item === priorityValue) ?? "none";
        const selectedAssignees = formData.getAll("assignee_ids");
        const assigneeIds = assignment.kind === "self"
            ? [assignment.member.user_id]
            : assignment.members.filter((member) => selectedAssignees.includes(member.user_id)).map((member) => member.user_id);
        const labelIds = formData.getAll("label_ids").map(String);
        const parentId = String(formData.get("parent_id") ?? "");
        const starts = String(formData.get("start_date") ?? "");
        const due = String(formData.get("due_date") ?? "");
        const estimate = String(formData.get("estimate_points") ?? "");

        if (!title || !stateId || createIssue.isPending) return;

        createIssue.mutate(
            {
                title,
                description: description || undefined,
                state_id: stateId,
                priority,
                assignee_ids: assigneeIds.length > 0 ? assigneeIds : undefined,
                label_ids: labelIds.length > 0 ? labelIds : undefined,
                parent_id: parentId || undefined,
                start_date: toProjectDate(starts, undefined, "00:00:00") ?? undefined,
                due_date: toProjectDate(due, undefined, "23:59:59") ?? undefined,
                estimate_points: estimate ? Number(estimate) : undefined,
            },
            { onSuccess: () => setOpen(false) },
        );
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(nextOpen) => {
                if (createIssue.isPending) return;
                if (nextOpen) createIssue.reset();
                setOpen(nextOpen);
            }}
        >
            <DialogTrigger render={<Button />}>Create issue</DialogTrigger>
            <DialogContent showCloseButton={false} className="max-h-[85dvh] overflow-y-auto sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>Create issue</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <fieldset disabled={createIssue.isPending} className="space-y-3">

                        <label className="block">
                            <span className="text-sm">Title</span>
                            <input
                                name="title"
                                required
                                className={fieldClass}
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
                                rows={3}
                                className={fieldClass}
                            />
                        </label>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block">
                                <span className="text-sm">Status</span>
                                <select name="state_id" defaultValue={defaultState.id} required className={fieldClass}>
                                    {states.map((state) => (
                                        <option key={state.id} value={state.id}>{state.name}</option>
                                    ))}
                                </select>
                            </label>
                            <label className="block">
                                <span className="text-sm">Priority</span>
                                <select name="priority" defaultValue="none" className={fieldClass}>
                                    {issuePriorities.map((priority) => (
                                        <option key={priority} value={priority}>
                                            {priority[0].toUpperCase() + priority.slice(1)}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            {assignment.kind === "self" ? (
                                <label className="block">
                                    <span className="text-sm">Assignee</span>
                                    <input readOnly value={`${assignment.member.user.display_name} (you)`} className={fieldClass} />
                                </label>
                            ) : (
                                <fieldset className="space-y-1">
                                    <legend className="text-sm">Assignees</legend>
                                    <div className="max-h-36 space-y-2 overflow-y-auto rounded-md border bg-background p-2">
                                        {assignment.members.map((member) => (
                                            <label key={member.user_id} className="flex items-center gap-2 text-sm">
                                                <input type="checkbox" name="assignee_ids" value={member.user_id} />
                                                <span className="wrap-anywhere">{member.user.display_name}</span>
                                            </label>
                                        ))}
                                    </div>
                                </fieldset>
                            )}
                            {labels.length > 0 && (
                                <label className="block">
                                    <span className="text-sm">Labels</span>
                                    <select name="label_ids" multiple size={3} className={fieldClass}>
                                        {labels.map((label) => (
                                            <option key={label.id} value={label.id}>{label.name}</option>
                                        ))}
                                    </select>
                                </label>
                            )}
                            <label className="block">
                                <span className="text-sm">Start date</span>
                                <input name="start_date" type="date" className={fieldClass} />
                            </label>
                            <label className="block">
                                <span className="text-sm">Due date</span>
                                <input name="due_date" type="date" className={fieldClass} />
                            </label>
                            <label className="block">
                                <span className="text-sm">Estimate points</span>
                                <input name="estimate_points" type="number" min={0} className={fieldClass} />
                            </label>
                            <label className="block">
                                <span className="text-sm">Parent issue</span>
                                <select name="parent_id" className={fieldClass} disabled={parents.isPending || parents.isError}>
                                    <option value="">
                                        {parents.isPending ? "Loading…" : parents.isError ? "Unavailable" : "None"}
                                    </option>
                                    {parents.data?.map((issue) => (
                                        <option key={issue.id} value={issue.id}>
                                            {projectIdentifier}{issue.sequence_id} {issue.title}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>
                    </fieldset>

                    {createIssue.error && (
                        <p role="alert" className="text-sm text-destructive">
                            {getRequestError(createIssue.error)}
                        </p>
                    )}

                    <DialogFooter>
                        <DialogClose
                            disabled={createIssue.isPending}
                            render={<Button type="button" variant="outline" />}
                        >
                            Cancel
                        </DialogClose>
                        <Button type="submit" disabled={createIssue.isPending}>
                            {createIssue.isPending ? "Creating…" : "Create issue"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
