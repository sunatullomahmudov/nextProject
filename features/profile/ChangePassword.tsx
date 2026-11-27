"use client";

import { useForm } from "react-hook-form";
import { useChangePassword } from "./hooks";

interface PasswordForm {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

export default function ChangePassword() {
  const passwordMutation = useChangePassword();

  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<PasswordForm>();

  const onSubmit = (data: PasswordForm) => {
    passwordMutation.mutate({
      current_password: data.current_password,
      new_password: data.new_password,
    }, {
      onSuccess: () => reset(),
    });
  };

  return (
    <div className="mx-auto mt-6 w-full max-w-2xl rounded-xl border border-current/15 p-6">
      <h2 className="text-xl font-semibold">Change password</h2>
      <p className="mt-1 text-sm text-stone-500">Update your account password.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
        <div className="space-y-2">
          <label className="text-sm font-medium">Current password</label>
          <input {...register("current_password", { required: "Current password is required" })} type="password" placeholder="Enter current password" className="w-full rounded-lg border border-current/15 bg-transparent px-4 py-3 text-sm outline-none focus:border-orange-600" />
          {errors.current_password && <p className="text-sm text-red-500">{errors.current_password.message}</p>}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">New password</label>
          <input {...register("new_password", { required: "New password is required", minLength: { value: 8, message: "Minimum 8 characters" } })} type="password" placeholder="Enter new password" className="w-full rounded-lg border border-current/15 bg-transparent px-4 py-3 text-sm outline-none focus:border-orange-600" />
          {errors.new_password && <p className="text-sm text-red-500">{errors.new_password.message}</p>}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Confirm password</label>
          <input {...register("confirm_password", { required: "Confirm your password", validate: (value) => value === watch("new_password") || "Passwords do not match" })} type="password" placeholder="Confirm new password" className="w-full rounded-lg border border-current/15 bg-transparent px-4 py-3 text-sm outline-none focus:border-orange-600" />
          {errors.confirm_password && <p className="text-sm text-red-500">{errors.confirm_password.message}</p>}
        </div>

        {passwordMutation.isSuccess && <p className="text-sm text-green-600">Password changed successfully</p>}

        {passwordMutation.isError && <p className="text-sm text-red-500">Failed to change password</p>}

        <button type="submit" disabled={passwordMutation.isPending} className="cursor-pointer rounded-lg bg-orange-600 px-5 py-3 text-sm font-medium text-white disabled:opacity-50">{passwordMutation.isPending ? "Saving..." : "Change password"}</button>
      </form>
    </div>
  );
}