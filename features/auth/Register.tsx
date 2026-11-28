"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { getRequestError } from "@/shared/api/workspaceApi";
import AuthCard, { authInputClass, authSubmitClass } from "./AuthCard";
import { useRegister } from "./hooks";

interface RegisterForm {
  display_name: string;
  email: string;
  password: string;
  invite_token: string;
}

export default function Register({ inviteToken }: { inviteToken?: string }) {
  const registration = useRegister();
  const loginHref = inviteToken ? `/login?invite_token=${encodeURIComponent(inviteToken)}` : "/login";
  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    defaultValues: { invite_token: inviteToken ?? "" },
  });

  function onSubmit(data: RegisterForm) {
    registration.mutate({ ...data, invite_token: data.invite_token.trim() || undefined });
  }

  return (
    <AuthCard title="Create account">
      <form onSubmit={handleSubmit(onSubmit)} aria-busy={registration.isPending} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="register-name" className="text-sm font-medium">Display name</label>
          <input
            {...register("display_name", {
              required: "Name is required",
              maxLength: { value: 100, message: "Use 100 characters or fewer" },
              setValueAs: (value: string) => value.trim(),
            })}
            id="register-name" type="text" autoComplete="nickname"
            aria-invalid={!!errors.display_name} aria-describedby={errors.display_name ? "register-name-error" : undefined}
            className={authInputClass}
          />
          {errors.display_name && <p id="register-name-error" className="text-sm text-destructive">{errors.display_name.message}</p>}
        </div>
        <div className="space-y-1.5">
          <label htmlFor="register-email" className="text-sm font-medium">Email</label>
          <input
            {...register("email", { required: "Email is required", setValueAs: (value: string) => value.trim() })}
            id="register-email" type="email" autoComplete="username" placeholder="name@example.com"
            aria-invalid={!!errors.email} aria-describedby={errors.email ? "register-email-error" : undefined}
            className={authInputClass}
          />
          {errors.email && <p id="register-email-error" className="text-sm text-destructive">{errors.email.message}</p>}
        </div>
        <div className="space-y-1.5">
          <label htmlFor="register-password" className="text-sm font-medium">Password</label>
          <input
            {...register("password", { required: "Password is required", minLength: { value: 8, message: "Use at least 8 characters" } })}
            id="register-password" type="password" autoComplete="new-password"
            aria-invalid={!!errors.password} aria-describedby="register-password-hint"
            className={authInputClass}
          />
          <p id="register-password-hint" className={`text-sm ${errors.password ? "text-destructive" : "text-muted-foreground"}`}>
            {errors.password?.message ?? "Use at least 8 characters"}
          </p>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="invite-token" className="text-sm font-medium">Invite token <span className="font-normal text-muted-foreground">(optional)</span></label>
          <input {...register("invite_token")} id="invite-token" type="text" autoComplete="off" className={authInputClass} />
        </div>
        {registration.error && <p role="alert" className="text-sm text-destructive">{getRequestError(registration.error)}</p>}
        <button disabled={registration.isPending} type="submit" className={authSubmitClass}>
          {registration.isPending ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already have an account? <Link href={loginHref} className="font-semibold text-orange-800 hover:underline dark:text-orange-300">Sign in</Link>
      </p>
    </AuthCard>
  );
}
