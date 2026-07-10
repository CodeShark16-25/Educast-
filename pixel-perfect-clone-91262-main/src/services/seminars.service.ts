import { api } from "./api";
import type {
  CreateSeminarRequest,
  Seminar,
  SeminarStatus,
  UpdateSeminarRequest,
} from "@/types/api";

export const seminarsService = {
  async listInstructor() {
    const { data } = await api.get<Seminar[]>("/api/seminars");
    return data;
  },
  async listStudent() {
    const { data } = await api.get<Seminar[]>("/api/seminars/student");
    return data;
  },
  async history() {
    const { data } = await api.get<Seminar[]>("/api/seminars/history");
    return data;
  },
  async live() {
    const res = await api.get<Seminar | "">("/api/seminars/live", {
      validateStatus: (s) => s === 200 || s === 204,
    });
    if (res.status === 204) return null;
    return res.data as Seminar;
  },
  async byId(id: string) {
    const { data } = await api.get<Seminar>(`/api/seminars/${id}`);
    return data;
  },
  async create(body: CreateSeminarRequest) {
    const { data } = await api.post<Seminar>("/api/seminars", body);
    return data;
  },
  async update(id: string, body: UpdateSeminarRequest) {
    const { data } = await api.put<Seminar>(`/api/seminars/${id}`, body);
    return data;
  },
  async remove(id: string) {
    await api.delete(`/api/seminars/${id}`);
  },
  async setStatus(id: string, status: SeminarStatus) {
    const { data } = await api.patch<Seminar>(`/api/seminars/${id}/status`, { status });
    return data;
  },
};
