"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { useLogin } from "./hooks";

interface LoginForm {
  email: string;
  password: string;
}

export default function Login({ inviteToken }: { inviteToken?: string }) {
  const loginMutation = useLogin(inviteToken);
  const registerHref = inviteToken ? `/register?invite_token=${encodeURIComponent(inviteToken)}` : "/register";

  const { register, handleSubmit, setError, formState: { errors } } = useForm<LoginForm>();

  const onSubmit = (data: LoginForm) => {
    loginMutation.mutate(data, {
      onError: (error) => {
        console.error(error);
        setError("root", { message: "Login failed" });
      },
    });
  };

  return (
    <div className="flex h-screen items-center justify-center bg-stone-100 px-4">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-600 text-xl font-semibold text-white">A</div>

        <h1 className="mt-5 text-2xl font-semibold text-stone-900">Welcome back</h1>
        <p className="mt-2 text-sm text-stone-500">Sign in to your account to continue.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-stone-700">Email</label>
            <input {...register("email", { required: "Email is required" })} type="email" placeholder="name@example.com" className="w-full rounded-lg border border-stone-300 px-4 py-3 text-sm text-stone-900 outline-none focus:border-orange-600" />
            {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-stone-700">Password</label>
            <input {...register("password", { required: "Password is required" })} type="password" placeholder="Enter your password" className="w-full rounded-lg border border-stone-300 px-4 py-3 text-sm text-stone-900 outline-none focus:border-orange-600" />
            {errors.password && <p className="text-sm text-red-500">{errors.password.message}</p>}
          </div>

          {errors.root && <p className="text-sm text-red-500">{errors.root.message}</p>}

          <button disabled={loginMutation.isPending} type="submit" className="w-full cursor-pointer rounded-lg bg-orange-600 py-3 text-sm font-medium text-white disabled:opacity-50">{loginMutation.isPending ? "Signing in..." : "Sign in"}</button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-500">Don&apos;t have an account? <Link href={registerHref} className="font-medium text-orange-600">Create account</Link></p>
      </div>
    </div>
  );
}
