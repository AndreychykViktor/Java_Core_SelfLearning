import { useQuery } from "@tanstack/react-query";
import { API_URL } from "../../constants/env.ts";

export type ChatContact = {
  id: string;
  username: string;
  email?: string;
  displayName?: string;
  avatarUrl?: string;
};

export type ChatThread = {
  id: string;
  participants: ChatContact[];
  createdAt: string;
  updatedAt: string;
  unreadCount: number;
  otherParticipant: ChatContact | null;
};

/** Порівняння id (щоб однаково працювало з UUID/string/number з API). */
export function sameContactId(
  a: string | number | undefined,
  b: string | number | undefined
): boolean {
  if (a == null || b == null) return false;
  return String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
}

/**
 * Повертає того, з ким переписується залогінений юзер — ніколи не поточного юзера.
 * Використовуй для списку чатів і для заголовку обраного чату (аватар + нік співрозмовника).
 */
export function getOtherParticipantFromThread(
  thread: ChatThread | null | undefined,
  currentUserId: string | number | undefined
): ChatContact | null {
  if (!thread) return null;
  const notMe = (c: ChatContact) => !sameContactId(c.id, currentUserId);
  const candidates: ChatContact[] = [
    thread.otherParticipant,
    ...(thread.participants ?? []),
  ].filter((c): c is ChatContact => c != null);
  return candidates.find(notMe) ?? null;
}

/** Витягує string id з відповіді API (UUID може бути string або об'єкт). */
function parseId(raw: Record<string, unknown> | null | undefined): string {
  if (!raw || typeof raw !== "object") return "";
  const v = raw.id ?? raw.userId;
  if (v == null) return "";
  if (typeof v === "string") return v.trim();
  if (typeof v === "number") return String(v);
  if (typeof v === "object" && v !== null && "toString" in v) {
    const s = (v as { toString?: () => string }).toString?.();
    return typeof s === "string" && s !== "[object Object]" ? s.trim() : "";
  }
  const s = String(v);
  return s === "[object Object]" ? "" : s.trim();
}

/** Нормалізує контакт з API (camelCase або snake_case) і гарантує відображуване ім'я та аватар. */
function normalizeContact(raw: Record<string, unknown> | null | undefined): ChatContact | null {
  if (!raw || typeof raw !== "object") return null;
  const id = parseId(raw);
  if (!id) return null;
  const username =
    (raw.username as string) ?? (raw.displayName as string) ?? (raw.email as string) ?? "";
  const email = (raw.email as string) ?? "";
  const displayName =
    (raw.displayName as string) ?? (raw.display_name as string) ?? (username || email || "User");
  const avatarUrl =
    (raw.avatarUrl as string) ?? (raw.avatar_url as string) ?? undefined;
  return {
    id,
    username: username || email || "User",
    email: email || undefined,
    displayName: displayName || "User",
    avatarUrl: avatarUrl?.trim() || undefined,
  };
}

/** Нормалізує тред з API: підтримка snake_case і гарантований otherParticipant з ім'ям/аватаром. */
function normalizeThread(raw: Record<string, unknown>): ChatThread {
  const id = String(raw.id ?? "").trim();
  const other =
    raw.otherParticipant ?? raw.other_participant;
  let otherParticipant = normalizeContact(
    typeof other === "object" && other !== null ? (other as Record<string, unknown>) : null
  );
  const participantsRaw = raw.participants;
  const participants: ChatContact[] = Array.isArray(participantsRaw)
    ? participantsRaw
        .map((p: unknown) =>
          normalizeContact(typeof p === "object" && p !== null ? (p as Record<string, unknown>) : null)
        )
        .filter((c): c is ChatContact => c !== null)
    : otherParticipant
      ? [otherParticipant]
      : [];
  if (!otherParticipant && participants.length > 0) {
    otherParticipant = participants[0];
  }
  const unreadCount = Number(raw.unreadCount ?? raw.unread_count ?? 0);
  return {
    id: id || crypto.randomUUID(),
    participants,
    createdAt: String(raw.createdAt ?? raw.created_at ?? ""),
    updatedAt: String(raw.updatedAt ?? raw.updated_at ?? ""),
    unreadCount: Number.isNaN(unreadCount) ? 0 : Math.max(0, unreadCount),
    otherParticipant,
  };
}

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
      const list = Array.isArray(data) ? data : [];
      return list.map((item: Record<string, unknown>) => normalizeThread(item));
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
      if (!res.ok) {
        const text = await res.text();
        let msg = "Could not start conversation. Try again later.";
        try {
          const json = text ? JSON.parse(text) : {};
          if (json.error && typeof json.error === "string") msg = json.error;
        } catch {
          if (res.status === 503) msg = "Chat is temporarily unavailable. Please try again later.";
        }
        throw new Error(msg);
      }
      const data = await res.json();
      return normalizeThread(typeof data === "object" && data !== null ? data : {});
    },
    enabled: !!otherUserId,
    staleTime: 1000 * 60,
  });
}
