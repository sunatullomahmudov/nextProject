"use client";

import { useForm } from "react-hook-form";
import { useChangePassword } from "./hooks";
import { getRequestError } from "@/shared/api/workspaceApi";

interface PasswordForm {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

export default function ChangePassword() {
  const passwordMutation = useChangePassword();

  const { register, handleSubmit, getValues, formState: { errors } } = useForm<PasswordForm>();

  const onSubmit = (data: PasswordForm) => {
    passwordMutation.mutate({
      current_password: data.current_password,
      new_password: data.new_password,
    });
  };

  return (
    <div className="mx-auto mt-6 w-full max-w-2xl rounded-xl border border-current/15 p-6">
      <h2 className="text-xl font-semibold">Change password</h2>
      <p className="mt-1 text-sm text-muted-foreground">You’ll need to sign in again after changing your password.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
        <div className="space-y-2">
          <label htmlFor="current-password" className="text-sm font-medium">Current password</label>
          <input id="current-password" {...register("current_password", { required: "Current password is required" })} type="password" autoComplete="current-password" className="w-full rounded-lg border border-current/15 bg-transparent px-4 py-3 text-sm outline-none focus:border-orange-600" />
          {errors.current_password && <p className="text-sm text-red-500">{errors.current_password.message}</p>}
        </div>

        <div className="space-y-2">
          <label htmlFor="new-password" className="text-sm font-medium">New password</label>
          <input id="new-password" {...register("new_password", { required: "New password is required", minLength: { value: 8, message: "Minimum 8 characters" } })} type="password" autoComplete="new-password" className="w-full rounded-lg border border-current/15 bg-transparent px-4 py-3 text-sm outline-none focus:border-orange-600" />
          {errors.new_password && <p className="text-sm text-red-500">{errors.new_password.message}</p>}
        </div>

        <div className="space-y-2">
          <label htmlFor="confirm-password" className="text-sm font-medium">Confirm password</label>
          <input id="confirm-password" {...register("confirm_password", { required: "Confirm your password", validate: (value) => value === getValues("new_password") || "Passwords do not match" })} type="password" autoComplete="new-password" className="w-full rounded-lg border border-current/15 bg-transparent px-4 py-3 text-sm outline-none focus:border-orange-600" />
          {errors.confirm_password && <p className="text-sm text-red-500">{errors.confirm_password.message}</p>}
        </div>

        {passwordMutation.isError && <p role="alert" className="text-sm text-red-600">{getRequestError(passwordMutation.error)}</p>}

        <button type="submit" disabled={passwordMutation.isPending} className="cursor-pointer rounded-lg bg-orange-600 px-5 py-3 text-sm font-medium text-white disabled:opacity-50">{passwordMutation.isPending ? "Saving..." : "Change password"}</button>
      </form>
    </div>
  );
}
