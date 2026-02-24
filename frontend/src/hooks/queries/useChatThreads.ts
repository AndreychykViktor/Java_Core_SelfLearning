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

async function fetchWithAuth(url: string) {
  const token = typeof window !== "undefined" ? localStorage.getItem("jwt") : null;
  if (!token) throw new Error("Not authenticated");
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (res.status === 401) throw new Error("Not authenticated");
  return res;
}

export function useChatThreads() {
  return useQuery<ChatThread[]>({
    queryKey: ["chat", "threads"],
    queryFn: async () => {
      const res = await fetchWithAuth(`${API_URL}/api/chat/threads`);
      if (!res.ok) throw new Error("Failed to load conversations");
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    },
    staleTime: 1000 * 60,
  });
}

/** Отримати або створити тред з користувачем (для кнопки "Повідомлення" на профілі) */
export function useGetOrCreateThread(otherUserId: string | null | undefined) {
  return useQuery<ChatThread | null>({
    queryKey: ["chat", "thread", otherUserId],
    queryFn: async () => {
      if (!otherUserId) return null;
      const res = await fetchWithAuth(`${API_URL}/api/chat/thread/${otherUserId}`);
      if (!res.ok) throw new Error("Failed to open conversation");
      const data = await res.json();
      return data as ChatThread;
    },
    enabled: !!otherUserId,
    staleTime: 1000 * 60,
  });
}
