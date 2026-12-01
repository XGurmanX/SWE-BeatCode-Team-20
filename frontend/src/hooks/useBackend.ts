import { useAuth0 } from "@auth0/auth0-react";
import { useCallback } from "react";

const BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? "";
const TIMEOUT_MS = 100_000;

export function useBackend() {
  const { getAccessTokenSilently, user } = useAuth0();
  const userId = user?.sub;

  const backendFetch = useCallback(
    async <T = unknown>(
      path: string,
      method: string = "GET",
      body?: object,
      headers: Record<string, string> = {}
    ): Promise<T> => {
      if (!userId) throw new Error("Not logged in");
      const token = await getAccessTokenSilently({ cacheMode: "off" });

      let res: Response;
      try {
        res = await fetch(`${BASE_URL}${path}`, {
          method,
          headers: {
            ...(body ? { "Content-Type": "application/json" } : {}),
            Authorization: `Bearer ${token}`,
            // "X-User-Id": userId,
            ...headers,
          },
          body: body ? JSON.stringify(body) : undefined,
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === "TimeoutError") {
          throw new Error("Request timed out", { cause: err });
        }
        throw err;
      }

      if (!res.ok) throw new Error(`API error ${res.status}`);
      if (res.status === 204) return undefined as T;
      return res.json() as Promise<T>;
    },
    [getAccessTokenSilently, userId]
  );

  return { backendFetch };
}