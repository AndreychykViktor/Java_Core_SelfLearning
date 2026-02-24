import { useContext, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { HeaderContentContext } from "../../context/HeaderContentProvider.tsx";
import { useChatThreads, useGetOrCreateThread } from "../../hooks/queries/useChatThreads.ts";
import { useChatMessages } from "../../hooks/queries/useChatMessages.ts";
import { useSendChatMessage } from "../../hooks/mutations/useSendChatMessage.ts";
import { useCurrentUser } from "../../hooks/auth/useCurrentUser.tsx";
import { useQueryClient } from "@tanstack/react-query";
import ProfilePic from "../user/ProfilePic.tsx";
import LoadingIcon from "../common/icons/LoadingIcon.tsx";

function MessagesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const withUserId = searchParams.get("with") ?? undefined;
  const { setHeaderContent } = useContext(HeaderContentContext);
  const queryClient = useQueryClient();
  const { data: currentUser } = useCurrentUser();
  const { data: threads = [], isLoading: threadsLoading, error: threadsError } = useChatThreads();
  const { data: threadFromProfile, isLoading: threadFromProfileLoading, error: threadFromProfileError } = useGetOrCreateThread(withUserId);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState("");
  const effectiveThreadId = selectedThreadId ?? threadFromProfile?.id ?? null;
  const { data: messages = [], isLoading: messagesLoading } = useChatMessages(effectiveThreadId);
  const sendMessage = useSendChatMessage(effectiveThreadId);

  useEffect(() => {
    if (threadFromProfile?.id) {
      setSelectedThreadId(threadFromProfile.id);
      queryClient.invalidateQueries({ queryKey: ["chat", "threads"] });
      setSearchParams({}, { replace: true });
    }
  }, [threadFromProfile?.id, queryClient, setSearchParams]);

  useEffect(() => {
    setHeaderContent("Messages");
  }, [setHeaderContent]);

  const displayThreads = threads.length > 0 ? threads : (threadFromProfile ? [threadFromProfile] : []);
  const selectedThread = displayThreads.find((t) => t.id === selectedThreadId) ?? (threadFromProfile?.id === selectedThreadId ? threadFromProfile : null);
  const otherParticipant = selectedThread?.otherParticipant;

  if (!currentUser) {
    return (
      <div className="flex flex-col h-full w-full flex-grow xl:border-x border-twitterBorder overflow-y-auto">
        <div className="flex flex-col items-center justify-center flex-grow text-twitterTextAlt p-4">
          <p className="text-lg">Messages</p>
          <p className="text-sm mt-2">Log in to see your conversations.</p>
        </div>
      </div>
    );
  }

  if (withUserId) {
    if (threadFromProfileLoading) {
      return (
        <div className="flex flex-col h-full w-full flex-grow xl:border-x border-twitterBorder overflow-y-auto">
          <div className="flex flex-col items-center justify-center flex-grow text-twitterTextAlt p-4">
            <LoadingIcon />
            <p className="text-sm mt-3">Opening conversation...</p>
          </div>
        </div>
      );
    }
    if (threadFromProfileError) {
      return (
        <div className="flex flex-col h-full w-full flex-grow xl:border-x border-twitterBorder overflow-y-auto">
          <div className="flex flex-col items-center justify-center flex-grow text-twitterTextAlt p-4">
            <p className="text-lg">Messages</p>
            <p className="text-sm mt-2">Could not start conversation. Try again later.</p>
          </div>
        </div>
      );
    }
    if (threadFromProfile) {
      const threadsToRender = displayThreads;
      const selThread = selectedThread ?? threadFromProfile;
      const other = selThread?.otherParticipant;
      const effectiveSelectedId = selectedThreadId ?? threadFromProfile.id;
      return (
        <div className="flex h-full w-full flex-grow xl:border-x border-twitterBorder overflow-hidden flex-col md:flex-row">
          <div className="w-full md:w-80 shrink-0 border-b md:border-b-0 md:border-r border-twitterBorder overflow-y-auto flex flex-col">
            {threadsToRender.map((thread) => {
              const o = thread.otherParticipant;
              const name = o?.displayName ?? o?.username ?? o?.email ?? "User";
              const isSelected = effectiveSelectedId === thread.id;
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => setSelectedThreadId(thread.id)}
                    className={`w-full flex items-center gap-3 p-3 text-left hover:bg-twitterTextAlt/10 transition ${isSelected ? "bg-twitterTextAlt/20" : ""}`}
                  >
                    <div className="w-12 h-12 shrink-0">
                      <ProfilePic userId={o?.id} avatarUrl={o?.avatarUrl} disableNavigation />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[var(--color-main)] truncate">{name}</p>
                      {thread.unreadCount > 0 && (
                        <p className="text-sm text-twitterTextAlt">{thread.unreadCount} new</p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="flex-1 flex flex-col min-h-0 bg-[var(--background-main)]">
              {other && (
                <div className="shrink-0 flex items-center gap-2 px-4 py-2 border-b border-twitterBorder">
                  <div className="w-8 h-8 shrink-0">
                    <ProfilePic userId={other.id} avatarUrl={other.avatarUrl} disableNavigation />
                  </div>
                  <p className="font-semibold text-[var(--color-main)] truncate">
                    {other.displayName ?? other.username ?? other.email ?? "User"}
                  </p>
                </div>
              )}
              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
                {messagesLoading ? (
                  <div className="flex justify-center py-4"><LoadingIcon /></div>
                ) : (
                  messages.map((msg) => {
                    const isOwn = String(msg.senderId) === String(currentUser?.id);
                    return (
                      <div
                        key={msg.id}
                        className={`max-w-[85%] flex gap-2 ${isOwn ? "self-end flex-row-reverse" : "self-start"}`}
                      >
                        {!isOwn && (
                          <div className="w-8 h-8 shrink-0 mt-0.5">
                            <ProfilePic userId={msg.senderId} avatarUrl={msg.senderAvatarUrl} displayName={msg.senderDisplayName ?? msg.senderUsername} disableNavigation />
                          </div>
                        )}
                        <div
                          className={`rounded-2xl px-4 py-2 ${
                            isOwn
                              ? "bg-[var(--color-main)] text-white"
                              : "bg-twitterTextAlt/20 text-[var(--color-main)]"
                          }`}
                        >
                          {!isOwn && (
                            <p className="text-xs font-semibold opacity-90 mb-0.5">
                              {msg.senderDisplayName ?? msg.senderUsername ?? "User"}
                            </p>
                          )}
                          <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                          <p className="text-xs opacity-80 mt-1">{new Date(msg.createdAt).toLocaleString()}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              <form
                className="shrink-0 p-3 border-t border-twitterBorder flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  const text = messageInput.trim();
                  if (!text || sendMessage.isPending) return;
                  sendMessage.mutate(text, { onSuccess: () => setMessageInput("") });
                }}
              >
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Message..."
                  className="flex-1 min-w-0 px-4 py-2 rounded-full bg-twitterTextAlt/10 text-[var(--color-main)] placeholder:text-twitterTextAlt border border-twitterBorder focus:outline-none focus:ring-2 focus:ring-[var(--color-main)]/50"
                  disabled={sendMessage.isPending}
                />
                <button
                  type="submit"
                  disabled={!messageInput.trim() || sendMessage.isPending}
                  className="px-4 py-2 rounded-full bg-[var(--color-main)] text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {sendMessage.isPending ? "..." : "Send"}
                </button>
              </form>
            </div>
          </div>
        );
    }
  }

  if (threadsLoading && !withUserId) {
    return (
      <div className="flex flex-col h-full w-full flex-grow xl:border-x border-twitterBorder overflow-y-auto">
        <div className="flex items-center justify-center flex-grow">
          <LoadingIcon />
        </div>
      </div>
    );
  }

  if (!withUserId && (threadsError || !threads.length)) {
    return (
      <div className="flex flex-col h-full w-full flex-grow xl:border-x border-twitterBorder overflow-y-auto">
        <div className="flex flex-col items-center justify-center flex-grow text-twitterTextAlt p-4">
          <p className="text-lg">Messages</p>
          <p className="text-sm mt-2">
            {threadsError ? "Could not load conversations." : "No conversations yet. Start a chat from someone's profile."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-grow xl:border-x border-twitterBorder overflow-hidden flex-col md:flex-row">
      <div className="w-full md:w-80 shrink-0 border-b md:border-b-0 md:border-r border-twitterBorder overflow-y-auto flex flex-col">
        {displayThreads.map((thread) => {
          const other = thread.otherParticipant;
          const name = other?.displayName ?? other?.username ?? other?.email ?? "User";
          const isSelected = selectedThreadId === thread.id;
          return (
            <button
              key={thread.id}
              type="button"
              onClick={() => setSelectedThreadId(thread.id)}
              className={`w-full flex items-center gap-3 p-3 text-left hover:bg-twitterTextAlt/10 transition ${
                isSelected ? "bg-twitterTextAlt/20" : ""
              }`}
            >
              <div className="w-12 h-12 shrink-0">
                <ProfilePic userId={other?.id} avatarUrl={other?.avatarUrl} disableNavigation />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-[var(--color-main)] truncate">{name}</p>
                {thread.unreadCount > 0 && (
                  <p className="text-sm text-twitterTextAlt">{thread.unreadCount} new</p>
                )}
              </div>
            </button>
          );
        })}
      </div>
      <div className="flex-1 flex flex-col min-h-0 bg-[var(--background-main)]">
        {selectedThreadId ? (
          <>
            {otherParticipant && (
              <div className="shrink-0 flex items-center gap-2 px-4 py-2 border-b border-twitterBorder">
                <div className="w-8 h-8 shrink-0">
                  <ProfilePic userId={otherParticipant.id} avatarUrl={otherParticipant.avatarUrl} disableNavigation />
                </div>
                <p className="font-semibold text-[var(--color-main)] truncate">
                  {otherParticipant.displayName ?? otherParticipant.username ?? otherParticipant.email ?? "User"}
                </p>
              </div>
            )}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
              {messagesLoading ? (
                <div className="flex justify-center py-4">
                  <LoadingIcon />
                </div>
              ) : (
                messages.map((msg) => {
                  const isOwn = String(msg.senderId) === String(currentUser?.id);
                  return (
                    <div
                      key={msg.id}
                      className={`max-w-[85%] flex gap-2 ${isOwn ? "self-end flex-row-reverse" : "self-start"}`}
                    >
                      {!isOwn && (
                        <div className="w-8 h-8 shrink-0 mt-0.5">
                          <ProfilePic userId={msg.senderId} avatarUrl={msg.senderAvatarUrl} displayName={msg.senderDisplayName ?? msg.senderUsername} disableNavigation />
                        </div>
                      )}
                      <div
                        className={`rounded-2xl px-4 py-2 ${
                          isOwn
                            ? "bg-[var(--color-main)] text-white"
                            : "bg-twitterTextAlt/20 text-[var(--color-main)]"
                        }`}
                      >
                        {!isOwn && (
                          <p className="text-xs font-semibold opacity-90 mb-0.5">
                            {msg.senderDisplayName ?? msg.senderUsername ?? "User"}
                          </p>
                        )}
                        <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                        <p className="text-xs opacity-80 mt-1">
                          {new Date(msg.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            <form
              className="shrink-0 p-3 border-t border-twitterBorder flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const text = messageInput.trim();
                if (!text || sendMessage.isPending) return;
                sendMessage.mutate(text, {
                  onSuccess: () => setMessageInput(""),
                });
              }}
            >
              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder="Message..."
                className="flex-1 min-w-0 px-4 py-2 rounded-full bg-twitterTextAlt/10 text-[var(--color-main)] placeholder:text-twitterTextAlt border border-twitterBorder focus:outline-none focus:ring-2 focus:ring-[var(--color-main)]/50"
                disabled={sendMessage.isPending}
              />
              <button
                type="submit"
                disabled={!messageInput.trim() || sendMessage.isPending}
                className="px-4 py-2 rounded-full bg-[var(--color-main)] text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {sendMessage.isPending ? "..." : "Send"}
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-twitterTextAlt p-4">
            <p>Choose a conversation</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default MessagesPage;
