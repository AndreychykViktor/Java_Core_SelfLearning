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

function normalizeMessage(raw: Record<string, unknown>): ChatMessage {
  const id = String(raw.id ?? raw.ID ?? "");
  const threadId = String(raw.threadId ?? raw.thread_id ?? "");
  const senderId = String(raw.senderId ?? raw.sender_id ?? "");
  const senderUsername = String(raw.senderUsername ?? raw.sender_username ?? "");
  const senderDisplayName = [raw.senderDisplayName, raw.sender_display_name].find(
    (v) => v != null && String(v).trim() !== ""
  ) as string | undefined;
  const senderAvatarUrl = [raw.senderAvatarUrl, raw.sender_avatar_url].find(
    (v) => v != null && String(v).trim() !== ""
  ) as string | undefined;
  const content = String(raw.content ?? "");
  const createdAt = String(raw.createdAt ?? raw.created_at ?? "");
  const messageType = String(raw.messageType ?? raw.message_type ?? "TEXT");
  return {
    id,
    threadId,
    senderId,
    senderUsername,
    senderDisplayName,
    senderAvatarUrl,
    content,
    createdAt,
    messageType,
  };
}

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
      const list = Array.isArray(data) ? data : [];
      return list.map((item: Record<string, unknown>) => normalizeMessage(item));
    },
    enabled: !!threadId,
    staleTime: 1000 * 30,
  });
}
