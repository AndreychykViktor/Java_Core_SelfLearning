import { useQuery } from "@tanstack/react-query";
import { API_URL } from "../../constants/env.ts";

export type ChatMessage = {
  id: string;
  threadId: string;
  senderId: string;
  senderUsername: string;
  senderDisplayName?: string;
  senderAvatarUrl?: string;
  content: string;
  createdAt: string;
  messageType: string;
};

export function useChatMessages(threadId: string | null | undefined) {
  return useQuery<ChatMessage[]>({
    queryKey: ["chat", "messages", threadId],
    queryFn: async () => {
      if (!threadId) return [];
      const token = typeof window !== "undefined" ? localStorage.getItem("jwt") : null;
      if (!token) throw new Error("Not authenticated");
      const res = await fetch(`${API_URL}/api/chat/thread/${threadId}/messages`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) throw new Error("Not authenticated");
      if (!res.ok) throw new Error("Failed to load messages");
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    },
    enabled: !!threadId,
    staleTime: 1000 * 30,
  });
}
