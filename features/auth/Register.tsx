"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { useRegister } from "./hooks";
import axios from "axios";

interface RegisterForm {
    display_name: string;
    email: string;
    password: string;
    invite_token?: string;
}

export default function Register({ inviteToken }: { inviteToken?: string }) {
    const registerMutation = useRegister();
    const loginHref = inviteToken ? `/login?invite_token=${encodeURIComponent(inviteToken)}` : "/login";

    const { register, handleSubmit, setError, formState: { errors } } = useForm<RegisterForm>({
        defaultValues: { invite_token: inviteToken ?? "" },
    });

    const onSubmit = (data: RegisterForm) => {
        registerMutation.mutate({
            email: data.email,
            password: data.password,
            display_name: data.display_name,
            invite_token: data.invite_token?.trim() || undefined,
        }, {
            onError: (error) => {
                if (axios.isAxiosError(error)) {
                    setError("root", {
                        message: error.response?.data?.error?.message || "Registration failed",
                    });
                } else {
                    setError("root", {
                        message: "Registration failed",
                    });
                }
            },
        });
    };

    return (
        <div className="flex h-screen items-center justify-center bg-stone-100 px-4">
            <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-600 text-xl font-semibold text-white">A</div>
                <h1 className="mt-5 text-2xl font-semibold text-stone-900">Create account</h1>
                <p className="mt-2 text-sm text-stone-500">Enter your details to get started.</p>

                <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-stone-700">Display name</label>
                        <input {...register("display_name", { required: "Name is required" })} type="text" placeholder="John Doe" className="w-full rounded-lg border border-stone-300 px-4 py-3 text-sm text-stone-900 outline-none focus:border-orange-600" />
                        {errors.display_name && <p className="text-sm text-red-500">{errors.display_name.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-stone-700">Email</label>
                        <input {...register("email", { required: "Email is required" })} type="email" placeholder="name@example.com" className="w-full rounded-lg border border-stone-300 px-4 py-3 text-sm text-stone-900 outline-none focus:border-orange-600" />
                        {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-stone-700">Password</label>
                        <input {...register("password", { required: "Password is required", minLength: { value: 8, message: "Minimum 8 characters" } })} type="password" placeholder="Enter your password" className="w-full rounded-lg border border-stone-300 px-4 py-3 text-sm text-stone-900 outline-none focus:border-orange-600" />
                        {errors.password && <p className="text-sm text-red-500">{errors.password.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-stone-700">Invite token (optional)</label>
                        <input {...register("invite_token")} type="text" placeholder="Enter invite token" className="w-full rounded-lg border border-stone-300 px-4 py-3 text-sm text-stone-900 outline-none focus:border-orange-600" />
                    </div>

                    {errors.root && <p className="text-sm text-red-500">{errors.root.message}</p>}

                    <button disabled={registerMutation.isPending} type="submit" className="w-full cursor-pointer rounded-lg bg-orange-600 py-3 text-sm font-medium text-white disabled:opacity-50">{registerMutation.isPending ? "Creating account..." : "Create account"}</button>
                </form>

                <p className="mt-6 text-center text-sm text-stone-500">Already have an account? <Link href={loginHref} className="font-medium text-orange-600">Sign in</Link></p>
            </div>
        </div>
    );
}
