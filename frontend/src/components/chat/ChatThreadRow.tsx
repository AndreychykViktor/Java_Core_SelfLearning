import ProfilePic from "../user/ProfilePic.tsx";
import { useUser } from "../../hooks/queries/useUser.tsx";
import type { ChatThread, ChatContact } from "../../hooks/queries/useChatThreads.ts";

type ChatThreadRowProps = {
  thread: ChatThread;
  currentUserId: string | number | undefined;
  isSelected: boolean;
  onSelect: () => void;
};

/** У треді повертає того, з ким переписується залогінений юзер (не себе). */
function getOtherParticipant(thread: ChatThread, currentUserId: string | number | undefined): ChatContact | null {
  const idStr = currentUserId != null ? String(currentUserId) : "";
  const notMe = (c: ChatContact) => c.id !== idStr && String(c.id) !== idStr;
  if (thread.otherParticipant && notMe(thread.otherParticipant)) return thread.otherParticipant;
  const fromList = thread.participants?.find(notMe) ?? null;
  return fromList ?? thread.otherParticipant ?? null;
}

/**
 * Рядок у списку чатів: фотка і нік того, з ким переписується залогінений юзер.
 */
export default function ChatThreadRow({ thread, currentUserId, isSelected, onSelect }: ChatThreadRowProps) {
  const o = getOtherParticipant(thread, currentUserId);
  const { data: profile } = useUser(o?.id);

  const displayName =
    (o?.displayName?.trim() && o.displayName) ??
    (o?.username?.trim() && o.username) ??
    (o?.email?.trim() && o.email) ??
    (profile?.displayName?.trim() && profile.displayName) ??
    (profile?.username?.trim() && profile.username) ??
    "User";

  const avatarUrl =
    (o?.avatarUrl?.trim() && o.avatarUrl) ?? (profile?.profilePictureUrl?.trim() && profile.profilePictureUrl) ?? undefined;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full flex items-center gap-3 p-3 text-left hover:bg-twitterTextAlt/10 transition ${isSelected ? "bg-twitterTextAlt/20" : ""}`}
    >
      <div className="w-12 h-12 shrink-0">
        <ProfilePic
          userId={o?.id}
          avatarUrl={avatarUrl}
          displayName={displayName}
          disableNavigation
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-[var(--color-main)] truncate">{displayName}</p>
        {thread.unreadCount > 0 && (
          <p className="text-sm text-twitterTextAlt">{thread.unreadCount} new</p>
        )}
      </div>
    </button>
  );
}
