import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "";

// Custom interface extending InternalAxiosRequestConfig to include _retry flag
interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// Queue item definition
interface QueueItem {
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}

// Configure global axios defaults
axios.defaults.withCredentials = true;

// Create centralized Axios instance
export const api = axios.create({
  baseURL: backendUrl,
  withCredentials: true,
});

let isRefreshing = false;
let failedQueue: QueueItem[] = [];

const processQueue = (error: AxiosError | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });

  failedQueue = [];
};

const responseInterceptor = async (error: AxiosError) => {
  const originalRequest = error.config as CustomAxiosRequestConfig | undefined;

  // Check if error is 401 and request exists and has not already been retried
  if (
    error.response?.status === 401 &&
    originalRequest &&
    !originalRequest._retry
  ) {
    // Exclude auth routes to prevent infinite refresh loops
    const requestUrl = originalRequest.url || "";
    if (
      requestUrl.includes("/api/user/frontend/login") ||
      requestUrl.includes("/api/user/frontend/refresh")
    ) {
      return Promise.reject(error);
    }

    // If refresh is already in progress, queue the failed request
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then(() => axios(originalRequest))
        .catch((err) => Promise.reject(err));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      // Attempt to refresh token
      const response = await axios.post(
        `${backendUrl}/api/user/frontend/refresh`,
        {},
        { withCredentials: true }
      );

      if (response.data?.success) {
        processQueue(null);
        return axios(originalRequest);
      } else {
        processQueue(error);
        return Promise.reject(error);
      }
    } catch (refreshError: any) {
      processQueue(refreshError);

      // Redirect to login if on browser environment
      if (typeof window !== "undefined") {
        if (!window.location.pathname.startsWith("/login")) {
          window.location.href = "/login";
        }
      }
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }

  return Promise.reject(error);
};

// Response Interceptors for handling 401 Unauthorized errors & Token Refreshing
api.interceptors.response.use((response) => response, responseInterceptor);
axios.interceptors.response.use((response) => response, responseInterceptor);

export default api;
