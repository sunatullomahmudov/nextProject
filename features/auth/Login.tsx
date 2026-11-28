"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { getRequestError } from "@/shared/api/workspaceApi";
import AuthCard, { authInputClass, authSubmitClass } from "./AuthCard";
import { useLogin } from "./hooks";

interface LoginForm {
  email: string;
  password: string;
}

export default function Login({ inviteToken }: { inviteToken?: string }) {
  const login = useLogin(inviteToken);
  const registerHref = inviteToken ? `/register?invite_token=${encodeURIComponent(inviteToken)}` : "/register";
  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>();

  return (
    <AuthCard title="Sign in">
      <form onSubmit={handleSubmit((data) => login.mutate(data))} aria-busy={login.isPending} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="login-email" className="text-sm font-medium">Email</label>
          <input
            {...register("email", { required: "Email is required", setValueAs: (value: string) => value.trim() })}
            id="login-email" type="email" autoComplete="username" placeholder="name@example.com"
            aria-invalid={!!errors.email} aria-describedby={errors.email ? "login-email-error" : undefined}
            className={authInputClass}
          />
          {errors.email && <p id="login-email-error" className="text-sm text-destructive">{errors.email.message}</p>}
        </div>
        <div className="space-y-1.5">
          <label htmlFor="login-password" className="text-sm font-medium">Password</label>
          <input
            {...register("password", { required: "Password is required" })}
            id="login-password" type="password" autoComplete="current-password"
            aria-invalid={!!errors.password} aria-describedby={errors.password ? "login-password-error" : undefined}
            className={authInputClass}
          />
          {errors.password && <p id="login-password-error" className="text-sm text-destructive">{errors.password.message}</p>}
        </div>
        {login.error && <p role="alert" className="text-sm text-destructive">{getRequestError(login.error)}</p>}
        <button disabled={login.isPending} type="submit" className={authSubmitClass}>
          {login.isPending ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-muted-foreground">
        Don&apos;t have an account? <Link href={registerHref} className="font-semibold text-orange-800 hover:underline dark:text-orange-300">Create account</Link>
      </p>
    </AuthCard>
  );
}
