"use client";

import { Alert, Button, Dialog, DialogContent, DialogTitle, MenuItem, TextField } from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { getRequestError } from "@/shared/api/workspaceApi";
import type { WorkspaceMember } from "./api";
import { addProjectMember, projectRoles, type ProjectMemberForm } from "./projectApi";

interface AddProjectMemberProps {
  path: string;
  members: WorkspaceMember[];
  onClose: () => void;
}

export default function AddProjectMember({ path, members, onClose }: AddProjectMemberProps) {
  const queryClient = useQueryClient();
  const { control, handleSubmit, formState: { errors } } = useForm<ProjectMemberForm>({
    defaultValues: { user_id: "", role: "member" },
  });
  const add = useMutation({
    mutationFn: (values: ProjectMemberForm) => addProjectMember(path, values),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["project-members", path] });
      onClose();
    },
  });

  return (
    <Dialog open onClose={add.isPending ? undefined : onClose} fullWidth maxWidth="xs" className="work-dialog" aria-labelledby="add-project-member-title">
      <DialogTitle id="add-project-member-title">Add project member</DialogTitle>
      <DialogContent>
        <form className="form-box" onSubmit={handleSubmit((values) => add.mutate(values))}>
          <Controller
            name="user_id"
            control={control}
            rules={{ required: "Select a member" }}
            render={({ field: { ref, ...field } }) => (
              <TextField {...field} inputRef={ref} size="small" label="Member" select error={!!errors.user_id} helperText={errors.user_id?.message}>
                {members.map((member) => (
                  <MenuItem key={member.user_id} value={member.user_id}>{member.user.display_name} ({member.user.email})</MenuItem>
                ))}
              </TextField>
            )}
          />
          <Controller name="role" control={control} render={({ field: { ref, ...field } }) => (
            <TextField {...field} inputRef={ref} size="small" label="Role" select>
              {projectRoles.map((role) => <MenuItem key={role} value={role}>{role}</MenuItem>)}
            </TextField>
          )} />
          {add.error && <Alert severity="error">{getRequestError(add.error)}</Alert>}
          <div className="form-actions">
            <Button onClick={onClose} color="inherit" className="normal-case" disabled={add.isPending}>Cancel</Button>
            <Button type="submit" variant="contained" className="create-button" disabled={add.isPending}>
              {add.isPending ? "Adding…" : "Add member"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
