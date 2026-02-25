import { useMutation, useQueryClient } from "@tanstack/react-query";
import { API_URL } from "../../constants/env.ts";
import { updateFirstPageFeed } from "./mutationHelpers/updateFirstPageFeed.tsx";

export const useDeletePost = (
  currentUserId: (number | string) | undefined,
  parentId?: number | string
) => {
  if (!currentUserId) return;

  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: number | string): Promise<number | string> => {
      const token = localStorage.getItem("jwt");
      const res = await fetch(`${API_URL}/api/posts/${postId}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!res.ok) {
        const errorMessage = await res.text();
        throw new Error(errorMessage || "Не вдалося видалити пост");
      }

      return postId;
    },

    onSuccess: (deletedPostId) => {
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      queryClient.invalidateQueries({ queryKey: ["feed"], refetchType: "active" });

      const isReply = !!parentId;

      if (isReply) {
        queryClient.invalidateQueries({ queryKey: ["post", parentId] });

        updateFirstPageFeed({
          queryClient,
          action: "Replies",
          currentUserId,
          postId: deletedPostId,
          isRemoving: true,
        });
      } else {
        ["For You", "Tweets"].forEach((feedType) => {
          updateFirstPageFeed({
            queryClient,
            action: feedType,
            currentUserId,
            postId: deletedPostId,
            isRemoving: true,
          });
        });
      }
    },

    onError: (error) => {
      console.error("Failed to delete post:", error.message);
    },
  });
};
