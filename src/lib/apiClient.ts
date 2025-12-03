import { useAuth } from "@/context/AuthContext";

const basePath = "/api";

type Method = "GET" | "POST" | "PATCH" | "DELETE";

type RequestOptions = {
  body?: unknown;
  method?: Method;
  signal?: AbortSignal;
};

export const useApiClient = () => {
  const { getToken } = useAuth();

  const request = async <T>(path: string, options: RequestOptions = {}): Promise<T> => {
    const token = await getToken();
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (token && token.length > 5) {
      headers.Authorization = `Bearer ${token}`;
    } else if (process.env.NEXT_PUBLIC_ENABLE_DEMO === "true" && process.env.NEXT_PUBLIC_DEMO_USER_ID) {
      headers["x-demo-user"] = process.env.NEXT_PUBLIC_DEMO_USER_ID;
    }

    const response = await fetch(`${basePath}${path}`, {
      method: options.method ?? "GET",
      body: options.body ? JSON.stringify(options.body) : undefined,
      headers,
      signal: options.signal,
    });

    const json = await response.json();
    if (!response.ok) {
      throw new Error(json.error ?? "Unexpected error");
    }
    return json as T;
  };

  return {
    get: <T>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: "GET" }),
    post: <T>(path: string, body?: unknown) => request<T>(path, { method: "POST", body }),
    patch: <T>(path: string, body?: unknown) => request<T>(path, { method: "PATCH", body }),
    del: <T>(path: string) => request<T>(path, { method: "DELETE" }),
  };
};
