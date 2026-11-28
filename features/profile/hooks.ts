"use client";

import { getSessionId } from "@/features/auth/session";
import { api, endSession } from "@/shared/api/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface UpdateProfileRequest {
  display_name?: string;
  avatar_url?: string | null;
}

interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: UpdateProfileRequest) => {
      const res = await api.patch("/auth/me", data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
};
export const useChangePassword = () => {
  return useMutation({
    mutationFn: async (data: ChangePasswordRequest) => {
      const sessionId = getSessionId();
      await api.post("/auth/change-password", data);
      // A successful password change already revokes the user's refresh tokens.
      if (sessionId) await endSession(sessionId).catch(() => {});
    },
  });
};
