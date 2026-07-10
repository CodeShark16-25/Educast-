import { api } from "./api";
import type { Attendance } from "@/types/api";

export const attendanceService = {
  async record(seminarId: string) {
    const { data } = await api.post<Attendance>("/api/attendance", { seminarId });
    return data;
  },
  async listStudent() {
    const { data } = await api.get<Attendance[]>("/api/attendance/student");
    return data;
  },
  async listForSeminar(seminarId: string) {
    const { data } = await api.get<Attendance[]>(`/api/attendance/${seminarId}`);
    return data;
  },
};
