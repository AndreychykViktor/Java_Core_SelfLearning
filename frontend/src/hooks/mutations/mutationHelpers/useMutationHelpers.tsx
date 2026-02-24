import { QueryClient } from "@tanstack/react-query";
import type { User } from "../../../types/User.ts";
import type { Post } from "../../../types/Post.ts";

export function getLikeOnUpdate(
  postId: number,
  currentUserId: number | undefined,
  queryClient: QueryClient
) {
  return (updatedPost: Post) => {
    const isNowLiked = (updatedPost.likedBy ?? []).includes(currentUserId ?? -1);

    queryClient.setQueryData<User>(["currentUser"], (prev) => {
      if (!prev) return prev;
      const list = prev.likedPosts ?? [];
      const alreadyThere = list.includes(postId);
      const likedPosts = isNowLiked
        ? alreadyThere
          ? list
          : [...list, postId]
        : list.filter((id) => id !== postId);

      return { ...prev, likedPosts };
    });
  };
}

export function getBookmarkOnUpdate(
  postId: number,
  currentUserId: number | undefined,
  queryClient: QueryClient
) {
  return (updatedPost: Post) => {
    const isNowBookmarked = (updatedPost.bookmarkedBy ?? []).includes(
      currentUserId ?? -1
    );

    queryClient.setQueryData<User>(["currentUser"], (prev) => {
      if (!prev) return prev;
      const list = prev.bookmarkedPosts ?? [];
      const alreadyThere = list.includes(postId);
      const bookmarkedPosts = isNowBookmarked
        ? alreadyThere
          ? list
          : [...list, postId]
        : list.filter((id) => id !== postId);

      return { ...prev, bookmarkedPosts };
    });

    if (!isNowBookmarked) {
      queryClient.invalidateQueries({
        queryKey: ["feed", "bookmarks", currentUserId],
      });
    }
  };
}

export function getRepostOnUpdate(
  postId: number,
  currentUserId: number | undefined,
  queryClient: QueryClient
) {
  return (updatedPost: Post) => {
    const isNowRetweeted = (updatedPost.retweetedBy ?? []).includes(
      currentUserId ?? -1
    );

    queryClient.setQueryData<User>(["currentUser"], (prev) => {
      if (!prev) return prev;
      const list = prev.retweets ?? [];
      const alreadyThere = list.includes(postId);
      const retweetedPosts = isNowRetweeted
        ? alreadyThere
          ? list
          : [...list, postId]
        : list.filter((id) => id !== postId);

      return { ...prev, retweetedPosts };
    });
  };
}
