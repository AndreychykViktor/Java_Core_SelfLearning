import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Post } from "../../types/Post.ts";
import { API_URL } from "../../constants/env.ts";
import { updateFirstPageFeed } from "./mutationHelpers/updateFirstPageFeed.tsx";

const postCacheKey = (postId: number | string) => ["post", String(postId)] as const;

export const useLikePost = (
  postId: number | string,
  currentUserId: (number | string) | undefined,
  { onUpdate }: { onUpdate?: (updatedPost: Post) => void } = {}
) => {
  const queryClient = useQueryClient();
  const key = postCacheKey(postId);

  return useMutation<
    { liked: boolean; totalLikes: number },
    Error,
    { isLiked: boolean },
    { previous: Post | null | undefined }
  >({
    mutationFn: async (_vars) => {
      const token = localStorage.getItem("jwt");
      if (!token) throw new Error("Not authenticated");
      const res = await fetch(`${API_URL}/api/likes/${String(postId)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: "{}",
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Like toggle failed");
      }
      return await res.json();
    },

    onMutate: async ({ isLiked }) => {
      await queryClient.cancelQueries({ queryKey: key });

      const previous = queryClient.getQueryData<Post>(key);
      if (!previous) return { previous: null };

      const optimisticPost: Post = {
        ...previous,
        liked: !isLiked,
        likesCount: Math.max(0, (previous.likesCount ?? previous.likedBy?.length ?? 0) + (isLiked ? -1 : 1)),
      };

      queryClient.setQueryData(key, optimisticPost);

      if (currentUserId) {
        updateFirstPageFeed({
          queryClient,
          action: "Liked",
          currentUserId,
          postId,
          isRemoving: isLiked,
        });
      }

      return { previous };
    },

    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(key, context.previous);
      }
    },

    onSuccess: (likeDto: { liked?: boolean; totalLikes?: number }) => {
      const prev = queryClient.getQueryData<Post>(key);
      if (prev != null && (likeDto.liked !== undefined || likeDto.totalLikes !== undefined)) {
        const merged: Post = {
          ...prev,
          ...(likeDto.liked !== undefined && { liked: likeDto.liked }),
          ...(typeof likeDto.totalLikes === "number" && { likesCount: likeDto.totalLikes }),
        };
        queryClient.setQueryData(key, merged);
        onUpdate?.(merged);
      }
      // Не інвалідуємо пост — залишаємо оновлений стан у кеші, щоб лайк одразу видно
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      queryClient.invalidateQueries({ queryKey: ["feed"], refetchType: "active" });
    },
  });
};
