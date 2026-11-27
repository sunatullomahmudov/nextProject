"use client";

import { api } from "@/shared/api/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { saveTokens, clearTokens, getRefreshToken } from "./session";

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
      router.replace(inviteToken ? `/invites/${encodeURIComponent(inviteToken)}` : "/profile");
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
    queryFn: async () => {
      const res = await api.get("/auth/me");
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
    mutationFn: async () => {
      const refreshToken = getRefreshToken();

      if (refreshToken) {
        const res = await api.post("/auth/logout", {
          refresh_token: refreshToken,
        });

        return res.data;
      }
    },
    onSettled: async () => {
      clearTokens();
      await queryClient.cancelQueries();
      queryClient.clear();
      router.replace("/login");
    },
  });
};
