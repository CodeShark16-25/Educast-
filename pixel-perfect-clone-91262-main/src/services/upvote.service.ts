import { api } from "./api";

export const upvoteService = {
  async toggle(doubtId: string) {
    const { data } = await api.post<{ upvoted: boolean; message: string }>("/api/upvote", {
      doubtId,
    });
    return data;
  },
  async status(doubtId: string) {
    const { data } = await api.get<{ upvoted: boolean }>(`/api/upvote/${doubtId}/status`);
    return data;
  },
  async count(doubtId: string) {
    const { data } = await api.get<{ count: number }>(`/api/upvote/${doubtId}/count`);
    return data;
  },
};
