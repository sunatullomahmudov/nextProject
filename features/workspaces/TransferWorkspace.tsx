"use client";

import { Alert, Button, Dialog, DialogContent, DialogTitle, MenuItem, TextField } from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import type { WorkspaceMember } from "@/features/members/api";
import { getRequestError } from "@/shared/api/workspaceApi";
import { transferWorkspace } from "./settingsApi";

interface TransferWorkspaceProps {
  slug: string;
  members: WorkspaceMember[];
  onClose: () => void;
}

export default function TransferWorkspace({ slug, members, onClose }: TransferWorkspaceProps) {
  const queryClient = useQueryClient();
  const { control, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { userId: "" },
  });
  const transfer = useMutation({
    mutationFn: (userId: string) => transferWorkspace(slug, userId),
    onSuccess: (workspace) => {
      queryClient.setQueryData(["workspace", slug], workspace);
      void queryClient.invalidateQueries({ queryKey: ["workspace-members", slug] });
      void queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      onClose();
    },
  });

  return (
    <Dialog open onClose={transfer.isPending ? undefined : onClose} fullWidth maxWidth="xs" className="work-dialog" aria-labelledby="transfer-workspace-title">
      <DialogTitle id="transfer-workspace-title">Transfer ownership</DialogTitle>
      <DialogContent>
        <form className="form-box" onSubmit={handleSubmit(({ userId }) => transfer.mutate(userId))}>
          <p className="text-sm text-muted-foreground">The selected member will become the workspace owner.</p>
          <Controller
            name="userId"
            control={control}
            rules={{ required: "Select a member" }}
            render={({ field: { ref, ...field } }) => (
              <TextField {...field} inputRef={ref} select label="New owner" size="small" error={!!errors.userId} helperText={errors.userId?.message}>
                {members.map((member) => (
                  <MenuItem key={member.user_id} value={member.user_id}>{member.user.display_name} ({member.user.email})</MenuItem>
                ))}
              </TextField>
            )}
          />
          {transfer.error && <Alert severity="error">{getRequestError(transfer.error)}</Alert>}
          <div className="form-actions">
            <Button onClick={onClose} color="inherit" className="normal-case" disabled={transfer.isPending}>Cancel</Button>
            <Button type="submit" variant="contained" className="create-button" disabled={transfer.isPending}>
              {transfer.isPending ? "Transferring…" : "Transfer ownership"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
