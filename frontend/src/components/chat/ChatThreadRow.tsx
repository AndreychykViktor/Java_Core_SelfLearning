import ProfilePic from "../user/ProfilePic.tsx";
import { useUser } from "../../hooks/queries/useUser.tsx";
import {
  type ChatThread,
  getOtherParticipantFromThread,
} from "../../hooks/queries/useChatThreads.ts";

type ChatThreadRowProps = {
  thread: ChatThread;
  currentUserId: string | number | undefined;
  isSelected: boolean;
  onSelect: () => void;
};

/**
 * Рядок у списку чатів: аватарка та нікнейм того юзера, з яким залогінений переписується.
 */
export default function ChatThreadRow({ thread, currentUserId, isSelected, onSelect }: ChatThreadRowProps) {
  const o = getOtherParticipantFromThread(thread, currentUserId);
  const otherId = o?.id != null && String(o.id).trim() && String(o.id) !== "[object Object]" ? String(o.id).trim() : undefined;
  const { data: profile } = useUser(otherId);

  const displayName =
    (profile?.displayName?.trim() && profile.displayName) ??
    (profile?.username?.trim() && profile.username) ??
    (o?.displayName?.trim() && o.displayName) ??
    (o?.username?.trim() && o.username) ??
    (o?.email?.trim() && o.email) ??
    "User";

  const avatarUrl =
    (o?.avatarUrl?.trim() && o.avatarUrl) ?? (profile?.profilePictureUrl?.trim() && profile.profilePictureUrl) ?? undefined;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full flex items-center gap-3 p-3 text-left hover:bg-twitterTextAlt/10 transition ${isSelected ? "bg-twitterTextAlt/20" : ""}`}
    >
      <div className="w-12 h-12 shrink-0 rounded-full overflow-hidden bg-twitterTextAlt/20">
        <ProfilePic
          userId={otherId}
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
