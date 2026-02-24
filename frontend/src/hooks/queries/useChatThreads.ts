import { useQuery } from "@tanstack/react-query";
import { API_URL } from "../../constants/env.ts";

export type ChatContact = {
  id: string;
  username: string;
  email?: string;
};

export type ChatThread = {
  id: string;
  participants: ChatContact[];
  createdAt: string;
  updatedAt: string;
  unreadCount: number;
  otherParticipant: ChatContact | null;
};

export function useChatThreads() {
  return useQuery<ChatThread[]>({
    queryKey: ["chat", "threads"],
    queryFn: async () => {
      const token = typeof window !== "undefined" ? localStorage.getItem("jwt") : null;
      if (!token) throw new Error("Not authenticated");
      const res = await fetch(`${API_URL}/api/chat/threads`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) throw new Error("Not authenticated");
      if (!res.ok) throw new Error("Failed to load conversations");
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    },
    staleTime: 1000 * 60,
  });
}
