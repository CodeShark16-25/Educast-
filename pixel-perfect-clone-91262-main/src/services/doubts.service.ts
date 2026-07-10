import { api } from "./api";
import type { CreateDoubtRequest, Doubt } from "@/types/api";

export const doubtsService = {
  async listForSeminar(seminarId: string) {
    const { data } = await api.get<Doubt[]>(`/api/doubts/${seminarId}`);
    return data;
  },
  async listStudent() {
    const { data } = await api.get<Doubt[]>("/api/doubts/student");
    return data;
  },
  async create(body: CreateDoubtRequest) {
    const { data } = await api.post<Doubt>("/api/doubts", body);
    return data;
  },
  async markAnswered(id: string) {
    const { data } = await api.patch<Doubt>(`/api/doubts/${id}/answered`);
    return data;
  },
};
