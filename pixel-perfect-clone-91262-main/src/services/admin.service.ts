import { api } from "./api";
import type { Seminar } from "@/types/api";

export interface AdminStudent {
  id: string;
  email: string;
  name: string;
  uniqueId: string | null;
  createdAt: string;
  _count: { attendance: number };
}

export interface AdminStats {
  students: number;
  seminars: number;
  liveSession: { id: string; title: string } | null;
}

export const adminService = {
  async getStudents() {
    const { data } = await api.get<AdminStudent[]>("/api/admin/students");
    return data;
  },
  async getSessions() {
    const { data } = await api.get<Seminar[]>("/api/admin/sessions");
    return data;
  },
  async getStats() {
    const { data } = await api.get<AdminStats>("/api/admin/stats");
    return data;
  },
};
