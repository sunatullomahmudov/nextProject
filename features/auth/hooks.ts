"use client";

import { api, endSession } from "@/shared/api/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { getSessionId, saveTokens } from "./session";

interface LoginRequest {
  email: string;
  password: string;
}

interface RegisterRequest {
  display_name: string;
  email: string;
  password: string;
  invite_token?: string;
}

export const useLogin = (inviteToken?: string) => {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: LoginRequest) => {
      const res = await api.post("/auth/login", data);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.clear();
      saveTokens(data.access_token, data.refresh_token);
      queryClient.setQueryData(["profile"], data.user);
      router.replace(inviteToken ? `/invites/${encodeURIComponent(inviteToken)}` : "/workspaces");
    },
  });
};

export const useRegister = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: RegisterRequest) => {
      const res = await api.post("/auth/register", data);
      return res.data;
    },
    onSuccess: (data, values) => {
      queryClient.clear();
      saveTokens(data.access_token, data.refresh_token);
      queryClient.setQueryData(["profile"], data.user);
      router.replace(values.invite_token ? "/workspaces" : "/profile");
    },
  });
};

export const useGetMe = (enabled = true) => {
  return useQuery({
    queryKey: ["profile"],
    queryFn: async ({ signal }) => {
      const res = await api.get("/auth/me", { signal });
      return res.data;
    },
    enabled,
    retry: false,
  });
};

export const useLogout = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => endSession(),
    onSettled: async () => {
      if (getSessionId()) return;
      await queryClient.cancelQueries();
      if (getSessionId()) return;
      queryClient.clear();
      router.replace("/login");
    },
  });
};
