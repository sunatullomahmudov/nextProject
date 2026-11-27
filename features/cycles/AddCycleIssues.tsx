"use client";

import { Alert, Button, Dialog, DialogContent, DialogTitle } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { getRequestError } from "@/shared/api/workspaceApi";
import { addCycleIssues, getProjectIssues, type CycleIssue } from "./api";

interface AddCycleIssuesProps {
  path: string;
  cycleId: string;
  linkedIssues: CycleIssue[];
  identifier: string;
  onClose: () => void;
}

export default function AddCycleIssues({ path, cycleId, linkedIssues, identifier, onClose }: AddCycleIssuesProps) {
  const queryClient = useQueryClient();
  const { control, handleSubmit, formState: { errors } } = useForm<{ issueIds: string[] }>({
    defaultValues: { issueIds: [] },
  });
  const { data: issues = [], isPending, error, refetch } = useQuery({
    queryKey: ["cycle-issue-options", path],
    queryFn: ({ signal }) => getProjectIssues(path, undefined, signal),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const available = issues.filter((issue) => !linkedIssues.some((linked) => linked.id === issue.id));
  const add = useMutation({
    mutationFn: (ids: string[]) => addCycleIssues(path, cycleId, ids),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["cycle", path] }),
        queryClient.invalidateQueries({ queryKey: ["cycle-issues", path] }),
      ]);
      onClose();
    },
  });

  return (
    <Dialog open onClose={add.isPending ? undefined : onClose} fullWidth maxWidth="sm" className="work-dialog" aria-labelledby="add-cycle-issues-title">
      <DialogTitle id="add-cycle-issues-title">Add issues</DialogTitle>
      <DialogContent>
        <form className="form-box" onSubmit={handleSubmit(({ issueIds }) => add.mutate(issueIds))}>
          {isPending && <p className="page-message" role="status">Loading issues…</p>}
          {error && <Alert severity="error" action={<Button onClick={() => refetch()}>Retry</Button>}>{getRequestError(error)}</Alert>}
          {!isPending && !error && available.length === 0 && <p className="page-message">No issues to add.</p>}
          {available.length > 0 && <p className="text-sm text-muted-foreground">Issues in another cycle will move to this one.</p>}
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
