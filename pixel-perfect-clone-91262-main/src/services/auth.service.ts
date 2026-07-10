import { api } from "./api";
import type { LoginRequest, LoginResponse, User } from "@/types/api";

export const authService = {
  async login(body: LoginRequest) {
    const { data } = await api.post<LoginResponse>("/api/auth/login", body);
    return data;
  },
  async logout() {
    await api.post("/api/auth/logout");
  },
  async forceLogout(body: { email?: string; uniqueId?: string }) {
    const { data } = await api.post<{ message: string }>("/api/auth/force-logout", body);
    return data;
  },
  async me() {
    const { data } = await api.get<User>("/api/auth/me");
    return data;
  },
};
