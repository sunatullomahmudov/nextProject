"use client";

import { Alert, Button, Dialog, DialogContent, DialogTitle } from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { api } from "@/shared/api/client";
import { getRequestError } from "@/shared/api/workspaceApi";
import useProjectIssues, { type ProjectIssue } from "./useProjectIssues";

interface AddProjectIssuesProps {
  path: string;
  group: "cycle" | "module";
  groupId: string;
  linkedIssues: ProjectIssue[];
  identifier: string;
  onClose: () => void;
}

export default function AddProjectIssues({ path, group, groupId, linkedIssues, identifier, onClose }: AddProjectIssuesProps) {
  const queryClient = useQueryClient();
  const { control, handleSubmit, formState: { errors } } = useForm<{ issueIds: string[] }>({
    defaultValues: { issueIds: [] },
  });
  const { data: issues = [], isPending, error, refetch } = useProjectIssues(path, group);
  const linkedIds = new Set(linkedIssues.map((issue) => issue.id));
  const available = issues.filter((issue) => !linkedIds.has(issue.id));
  const add = useMutation({
    mutationFn: async (issueIds: string[]) => {
      await api.post(`${path}/${group}s/${encodeURIComponent(groupId)}/issues`, {
        issue_ids: issueIds,
      });
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [group, path] }),
        queryClient.invalidateQueries({ queryKey: [`${group}-issues`, path] }),
      ]);
      onClose();
    },
  });

  return (
    <Dialog open onClose={add.isPending ? undefined : onClose} fullWidth maxWidth="sm" className="work-dialog" aria-labelledby="add-project-issues-title">
      <DialogTitle id="add-project-issues-title">Add issues</DialogTitle>
      <DialogContent>
        <form className="form-box" onSubmit={handleSubmit(({ issueIds }) => add.mutate(issueIds))}>
          {isPending && <p className="page-message" role="status">Loading issues…</p>}
          {error && <Alert severity="error" action={<Button onClick={() => refetch()}>Retry</Button>}>{getRequestError(error)}</Alert>}
          {!isPending && !error && available.length === 0 && <p className="page-message">No issues to add.</p>}
          {group === "cycle" && available.length > 0 && <p className="text-sm text-muted-foreground">Issues in another cycle will move to this one.</p>}
          {available.length > 0 && (
            <Controller
              name="issueIds"
              control={control}
              rules={{ validate: (ids) => ids.length > 0 || "Select at least one issue" }}
              render={({ field }) => (
                <fieldset className="max-h-64 space-y-1 overflow-y-auto">
                  <legend className="sr-only">Select issues</legend>
                  {available.map((issue) => (
                    <label key={issue.id} className="flex items-start gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted">
                      <input
                        type="checkbox"
                        className="mt-1 accent-orange-700"
                        checked={field.value.includes(issue.id)}
                        onChange={(event) => {
                          const ids = event.target.checked ? [...field.value, issue.id] : field.value.filter((id) => id !== issue.id);
                          field.onChange(ids);
                        }}
                      />
                      <span className="min-w-0 break-words">
                        <span className="mr-1 font-mono text-xs text-muted-foreground">{identifier}{issue.sequence_id}</span>{" "}
                        {issue.title}
                      </span>
                    </label>
                  ))}
                </fieldset>
              )}
            />
          )}
          {errors.issueIds && <Alert severity="error">{errors.issueIds.message}</Alert>}
          {add.error && <Alert severity="error">{getRequestError(add.error)}</Alert>}
          <div className="form-actions">
            <Button onClick={onClose} color="inherit" className="normal-case" disabled={add.isPending}>Cancel</Button>
            <Button type="submit" variant="contained" className="create-button" disabled={add.isPending || isPending || !!error || available.length === 0}>
              Add issues
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
