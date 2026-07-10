import { api } from "./api";
import type { Topic } from "@/types/api";

export const topicsService = {
  async list(seminarId: string) {
    const { data } = await api.get<Topic[]>(`/api/topics/${seminarId}`);
    return data;
  },
  async create(seminarId: string, title: string) {
    const { data } = await api.post<Topic>(`/api/topics/${seminarId}`, { title });
    return data;
  },
  async remove(seminarId: string, topicId: string) {
    await api.delete(`/api/topics/${seminarId}/${topicId}`);
  },
  async reorder(seminarId: string, topics: { id: string; displayOrder: number }[]) {
    const { data } = await api.put<Topic[]>(`/api/topics/${seminarId}/reorder`, { topics });
    return data;
  },
};
