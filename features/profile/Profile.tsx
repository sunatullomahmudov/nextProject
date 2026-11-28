"use client";

import { useForm } from "react-hook-form";
import { useGetMe } from "@/features/auth/hooks";
import { useUpdateProfile } from "./hooks";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getRequestError } from "@/shared/api/workspaceApi";

interface ProfileForm {
  display_name: string;
  avatar_url: string;
}

export default function Profile() {
  const { data: user, isLoading, isError } = useGetMe();
  const updateMutation = useUpdateProfile();

  const { register, handleSubmit, formState: { errors } } = useForm<ProfileForm>({
    values: {
      display_name: user?.display_name || "",
      avatar_url: user?.avatar_url || "",
    },
  });

  const onSubmit = (data: ProfileForm) => {
    updateMutation.mutate({
      display_name: data.display_name.trim(),
      avatar_url: data.avatar_url.trim() || null,
    });
  };

  if (isLoading) return <p>Loading...</p>;

  if (isError) return <p className="text-red-500">Failed to load profile</p>;

  return (
    <div className="mx-auto w-full max-w-2xl">
      <h1 className="text-2xl font-semibold">Profile</h1>
      <p className="mt-1 text-sm text-stone-500">Manage your personal information.</p>

      <div className="mt-6 rounded-xl border border-current/15 p-6">
        <div className="flex items-center gap-4">
          <Avatar className="h-20 w-20">
            <AvatarImage src={user?.avatar_url || undefined} />
            <AvatarFallback className="bg-orange-100 text-2xl text-orange-600">{user?.display_name?.slice(0, 2).toUpperCase() || "U"}</AvatarFallback>
          </Avatar>

          <div>
            <h2 className="text-lg font-semibold">{user?.display_name}</h2>
            <p className="text-sm text-stone-500">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-medium">Display name</label>
            <input {...register("display_name", { required: "Name is required" })} type="text" placeholder="Enter your name" className="w-full rounded-lg border border-current/15 bg-transparent px-4 py-3 text-sm outline-none focus:border-orange-600" />
            {errors.display_name && <p className="text-sm text-red-500">{errors.display_name.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Email</label>
            <input value={user?.email || ""} type="email" disabled className="w-full rounded-lg border border-current/15 bg-stone-500/5 px-4 py-3 text-sm opacity-60" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Avatar URL</label>
            <input {...register("avatar_url")} type="url" placeholder="https://example.com/avatar.png" className="w-full rounded-lg border border-current/15 bg-transparent px-4 py-3 text-sm outline-none focus:border-orange-600" />
          </div>

          {updateMutation.isSuccess && <p className="text-sm text-green-600">Profile updated successfully</p>}

          {updateMutation.isError && <p role="alert" className="text-sm text-red-600">{getRequestError(updateMutation.error)}</p>}

          <button disabled={updateMutation.isPending} type="submit" className="cursor-pointer rounded-lg bg-orange-600 px-5 py-3 text-sm font-medium text-white disabled:opacity-50">{updateMutation.isPending ? "Saving..." : "Save changes"}</button>
        </form>
      </div>
    </div>
  );
}
