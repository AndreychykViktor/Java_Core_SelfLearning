import { useMutation, useQueryClient } from "@tanstack/react-query";
import { API_URL } from "../../constants/env.ts";
import type { ChatMessage } from "../queries/useChatMessages.ts";

export function useSendChatMessage(threadId: string | null) {
  const queryClient = useQueryClient();

  return useMutation<ChatMessage, Error, string>({
    mutationFn: async (content: string) => {
      if (!threadId) throw new Error("No thread selected");
      const token = localStorage.getItem("jwt");
      if (!token) throw new Error("Not authenticated");
      const res = await fetch(`${API_URL}/api/chat/thread/${threadId}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: content.trim() }),
      });
      if (res.status === 401) throw new Error("Not authenticated");
      if (!res.ok) throw new Error("Failed to send message");
      return res.json();
    },
    onSuccess: (_data, _content, _ctx) => {
      queryClient.invalidateQueries({ queryKey: ["chat", "messages", threadId] });
      queryClient.invalidateQueries({ queryKey: ["chat", "threads"] });
    },
  });
}
