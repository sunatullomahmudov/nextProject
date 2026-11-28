import axios, { type InternalAxiosRequestConfig } from "axios";
import { clearTokens, getSession, updateTokens } from "@/features/auth/session";

const baseURL = process.env.NEXT_PUBLIC_API_URL;
const sessionApi = axios.create({ baseURL, timeout: 15_000 });
const publicAuthRoutes = new Set(["/auth/login", "/auth/register", "/auth/refresh", "/auth/logout"]);

export const api = axios.create({ baseURL });

interface SessionRequest extends InternalAxiosRequestConfig {
  sessionId?: string;
  retried?: boolean;
}

let sessionQueue: Promise<unknown> = Promise.resolve();

async function withSessionLock<T>(task: () => Promise<T>): Promise<T> {
  if (typeof navigator !== "undefined" && navigator.locks) {
    return navigator.locks.request("task-management-session", task);
  }

  const result = sessionQueue.then(task);
  sessionQueue = result.catch(() => {});
  return result;
}

export async function endSession(sessionId = getSession()?.id) {
  await withSessionLock(async () => {
    const session = getSession();
    if (!session || session.id !== sessionId) return;

    clearTokens();
    if (session.refresh_token) {
      await sessionApi.post("/auth/logout", { refresh_token: session.refresh_token });
    }
  });
}

api.interceptors.request.use((config: SessionRequest) => {
  if (publicAuthRoutes.has(config.url ?? "")) return config;

  const session = getSession();
  if (config.retried && config.sessionId !== session?.id) {
    throw new axios.CanceledError("Session changed");
  }
  config.sessionId = session?.id;
  if (session?.access_token) {
    config.headers.set("Authorization", `Bearer ${session.access_token}`);
  }
  return config;
});

api.interceptors.response.use(undefined, async (error) => {
  const request: SessionRequest | undefined = error.config;
  if (error.response?.status !== 401 || !request?.sessionId || request.retried) throw error;
  if (request.url === "/auth/change-password" && error.response.data?.error?.message === "Current password is incorrect") {
    throw error;
  }

  await withSessionLock(async () => {
    const session = getSession();
    if (!session || session.id !== request.sessionId) {
      throw new axios.CanceledError("Session changed");
    }
    if (session.access_token && request.headers.get("Authorization") !== `Bearer ${session.access_token}`) return;

    if (!session.refresh_token) {
      clearTokens();
      throw error;
    }

    try {
      const { data } = await sessionApi.post<{ access_token: string; refresh_token: string }>(
        "/auth/refresh",
        { refresh_token: session.refresh_token },
      );
      if (!updateTokens(session, data.access_token, data.refresh_token)) {
        throw new axios.CanceledError("Session changed");
      }
    } catch (refreshError) {
      const status = axios.isAxiosError(refreshError) ? refreshError.response?.status : undefined;
      const current = getSession();
      if ((status === 401 || status === 403) && current?.id === session.id) {
        if (current.refresh_token !== session.refresh_token) return;
        clearTokens();
      }
      throw refreshError;
    }
  });

  request.retried = true;
  return api(request);
});
