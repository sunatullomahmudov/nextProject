import axios from "axios";
import { getAccessToken, getRefreshToken, saveTokens, clearTokens } from "@/features/auth/session";

const baseURL = process.env.NEXT_PUBLIC_API_URL;

export const api = axios.create({
  baseURL,
});

let refreshRequest: Promise<void> | undefined;

const refreshAccessToken = async () => {
  const refreshToken = getRefreshToken();

  if (!refreshToken) {
    throw new Error("Refresh token not found");
  }

  const res = await axios.post(`${baseURL}/auth/refresh`, {
    refresh_token: refreshToken,
  });

  saveTokens(
    res.data.access_token,
    res.data.refresh_token || refreshToken
  );
};

const logoutUser = () => {
  clearTokens();

  if (typeof window !== "undefined") {
    window.location.replace("/login");
  }
};

api.interceptors.request.use((config) => {
  const token = getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const request = error.config;

    if (error.response?.status !== 401 || !request) {
      return Promise.reject(error);
    }

    if (request.url?.startsWith("/auth/") && request.url !== "/auth/me" && request.url !== "/auth/change-password") {
      return Promise.reject(error);
    }

    if (request._retry) {
      return Promise.reject(error);
    }

    request._retry = true;

    try {
      const token = getAccessToken();

      if (!token || request.headers?.Authorization === `Bearer ${token}`) {
        refreshRequest ??= refreshAccessToken().finally(() => {
          refreshRequest = undefined;
        });
        await refreshRequest;
      }

      return api(request);
    } catch (error) {
      logoutUser();

      return Promise.reject(error);
    }
  }
);
