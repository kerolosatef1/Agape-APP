import axios from "axios";
import { TokenService } from "../secure-store/token.service";
import { API_CONFIG } from "../../constants/api";
import { router } from "expo-router";
import { AxiosError } from "axios";
// Single instance — no server/client split needed in RN
export const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor — attach JWT token
api.interceptors.request.use(
  async (config) => {
    // Skip auth header for login & register
    const publicPaths = [
      API_CONFIG.AUTH.TOKEN,
      API_CONFIG.AUTH.REGISTER_ORG,
      API_CONFIG.AUTH.REGISTER_USER,
    ];

    const isPublic = publicPaths.some((path) => config.url?.includes(path));
    if (isPublic) return config;

    const token = await TokenService.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // TODO: Implement refresh token logic here if your API supports it
      // const refreshToken = await TokenService.getRefreshToken();
      // if (refreshToken) {
      //   try {
      //     const { data } = await axios.post(`${API_CONFIG.BASE_URL}/Auth/refresh`, {
      //       refreshToken,
      //     });
      //     await TokenService.setToken(data.token);
      //     originalRequest.headers.Authorization = `Bearer ${data.token}`;
      //     return api(originalRequest);
      //   } catch {
      //     await TokenService.clearAll();
      //     router.replace("/(auth)/login");
      //   }
      // }

      // No refresh token → clear and redirect to login
      await TokenService.clearAll();
      router.replace("/(auth)/login");
    }

    return Promise.reject(error);
  }
);
export function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data;
    if (typeof data === "string") return data;
    if (data?.message) return data.message;
    if (data?.title) return data.title;
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return "حدث خطأ غير متوقع";
}