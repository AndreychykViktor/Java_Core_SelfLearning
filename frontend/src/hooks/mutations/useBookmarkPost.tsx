import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Post } from "../../types/Post.ts";
import { API_URL } from "../../constants/env.ts";
import { updateFirstPageFeed } from "./mutationHelpers/updateFirstPageFeed.tsx";

export const useBookmarkPost = (
  postId: number | string,
  currentUserId: (number | string) | undefined,
  { onUpdate }: { onUpdate?: (updatedPost: Post) => void } = {}
) => {
  const queryClient = useQueryClient();

  return useMutation<Post | undefined, Error, { isBookmarked: boolean }, { previous: Post | null | undefined }>({
    mutationFn: async ({ isBookmarked }) => {
      const token = localStorage.getItem("jwt");
      const url = `${API_URL}/api/posts/${postId}/save`;
      const res = await fetch(url, {
        method: isBookmarked ? "DELETE" : "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Bookmark request failed");
      return undefined;
    },

    onMutate: async ({ isBookmarked }) => {
      await queryClient.cancelQueries({ queryKey: ["post", postId] });

      const previous = queryClient.getQueryData<Post>(["post", postId]);
      if (!previous) return { previous: null };

      const newBookmarkedBy = isBookmarked
        ? previous.bookmarkedBy.filter((id) => id !== currentUserId)
        : [...previous.bookmarkedBy, currentUserId!];

      const optimisticPost: Post = {
        ...previous,
        bookmarkedBy: newBookmarkedBy,
      };

      queryClient.setQueryData(["post", postId], optimisticPost);

      if (currentUserId) {
        updateFirstPageFeed({
          queryClient,
          action: "Bookmarks",
          currentUserId,
          postId,
          isRemoving: isBookmarked,
        });
      }

      return { previous };
    },

    onError: (_err, _vars, context) => {
      if (context?.previous != null) {
        queryClient.setQueryData(["post", postId], context.previous);
      }
    },

    onSuccess: (updatedPost) => {
      if (updatedPost) onUpdate?.(updatedPost);
      queryClient.invalidateQueries({ queryKey: ["post", postId] });
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    },
  });
};
