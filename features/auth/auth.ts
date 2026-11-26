import { api } from "@/shared/api/client";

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

interface RefreshRequest {
  refresh_token: string;
}

interface LogoutRequest {
  refresh_token: string;
}

export const register = async (data: RegisterRequest) => {
  const res = await api.post("/auth/register", data);
  return res.data;
};

export const login = async (data: LoginRequest) => {
  const res = await api.post("/auth/login", data);
  return res.data;
};

export const refresh = async (data: RefreshRequest) => {
  const res = await api.post("/auth/refresh", data);
  return res.data;
};

export const logout = async (data: LogoutRequest) => {
  const res = await api.post("/auth/logout", data);
  return res.data;
};

export const getMe = async () => {
  const res = await api.get("/auth/me");
  return res.data;
};