const sessionKey = "task-management-session";
const sessionEvent = "task-management-session-change";

interface Session {
  id: string;
  access_token: string | null;
  refresh_token: string | null;
}

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;

  const stored = localStorage.getItem(sessionKey);
  if (stored) {
    try {
      const session = JSON.parse(stored) as Session | null;
      return typeof session?.id === "string" ? session : null;
    } catch {
      return null;
    }
  }

  const access_token = localStorage.getItem("token");
  const refresh_token = localStorage.getItem("refreshToken");
  return access_token || refresh_token ? { id: "legacy", access_token, refresh_token } : null;
}

export function getAccessToken() {
  return getSession()?.access_token ?? null;
}

export function getSessionId() {
  return getSession()?.id ?? null;
}

export function subscribeToSession(callback: () => void) {
  window.addEventListener(sessionEvent, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(sessionEvent, callback);
    window.removeEventListener("storage", callback);
  };
}

function writeSession(session: Session) {
  localStorage.setItem(sessionKey, JSON.stringify(session));
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
  window.dispatchEvent(new Event(sessionEvent));
}

export function saveTokens(access_token: string, refresh_token: string) {
  const id = crypto.getRandomValues(new Uint32Array(4)).join("-");
  writeSession({ id, access_token, refresh_token });
}

export function updateTokens(previous: Session, access_token: string, refresh_token: string) {
  const current = getSession();
  if (current?.id !== previous.id) return false;
  if (current.refresh_token === previous.refresh_token) {
    writeSession({ id: previous.id, access_token, refresh_token });
  }
  return true;
}

export function clearTokens() {
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem(sessionKey);
  window.dispatchEvent(new Event(sessionEvent));
}
