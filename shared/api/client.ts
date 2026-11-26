export async function apiRequest(path: string, options?: RequestInit) {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!baseUrl) {
    throw new Error("Set NEXT_PUBLIC_API_URL to the backend URL.");
  }

  const response = await fetch(new URL(path, baseUrl), options);

  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}.`);
  }

  return response;
}
