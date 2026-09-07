import axios, {
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";

const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "";

interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface QueueItem {
  resolve: () => void;
  reject: (reason?: unknown) => void;
}

export const api = axios.create({
  baseURL: backendUrl,
  withCredentials: true,
});

let isRefreshing = false;
let failedQueue: QueueItem[] = [];

const processQueue = (error: AxiosError | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve();
    }
  });

  failedQueue = [];
};

const responseInterceptor = async (error: AxiosError) => {
  const originalRequest =
    error.config as CustomAxiosRequestConfig | undefined;

  if (
    error.response?.status !== 401 ||
    !originalRequest ||
    originalRequest._retry
  ) {
    return Promise.reject(error);
  }

  const requestUrl = originalRequest.url || "";

  // Never refresh for login/refresh requests
  if (
    requestUrl.includes("/api/user/frontend/login") ||
    requestUrl.includes("/api/user/frontend/refresh")
  ) {
    return Promise.reject(error);
  }

  // If another request is already refreshing the token,
  // wait until it finishes.
  if (isRefreshing) {
    return new Promise<void>((resolve, reject) => {
      failedQueue.push({
        resolve,
        reject,
      });
    }).then(() => {
      return api(originalRequest);
    });
  }

  originalRequest._retry = true;
  isRefreshing = true;

  try {
    /**
     * Use a separate axios instance here.
     *
     * This prevents the refresh request itself from
     * triggering the same interceptor.
     */
    const refreshClient = axios.create({
      baseURL: backendUrl,
      withCredentials: true,
    });

    const response = await refreshClient.post(
      "/api/user/frontend/refresh",
      {}
    );

    if (!response.data?.success) {
      throw new Error("Token refresh failed");
    }

    // Refresh successful
    processQueue(null);

    // Retry original request
    return api(originalRequest);
  } catch (refreshError) {
    processQueue(refreshError as AxiosError);

    if (typeof window !== "undefined") {
      const pathname = window.location.pathname;
      const isPublicRoute =
        pathname === "/" ||
        pathname.startsWith("/public") ||
        pathname.startsWith("/privacy-policy") ||
        pathname.startsWith("/login");

      if (!isPublicRoute) {
        window.location.href = "/login";
      }
    }

    return Promise.reject(refreshError);
  } finally {
    isRefreshing = false;
  }
};

api.interceptors.response.use(
  (response) => response,
  responseInterceptor
);

export default api;