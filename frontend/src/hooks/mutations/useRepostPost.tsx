import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Post } from "../../types/Post.ts";
import { API_URL } from "../../constants/env.ts";
import { updateFirstPageFeed } from "./mutationHelpers/updateFirstPageFeed.tsx";

const postCacheKey = (postId: number | string) => ["post", String(postId)] as const;

export const useRepostPost = (
  postId: number | string,
  currentUserId: (number | string) | undefined,
  { onUpdate }: { onUpdate?: (updatedPost: Post) => void } = {}
) => {
  const queryClient = useQueryClient();
  const key = postCacheKey(postId);

  return useMutation<
    { reposted: boolean; repostsCount: number },
    Error,
    { isRetweeted: boolean },
    { previous: Post | null | undefined }
  >({
    mutationFn: async ({ isRetweeted }) => {
      const token = localStorage.getItem("jwt");
      if (!token) throw new Error("Not authenticated");
      const url = isRetweeted
        ? `${API_URL}/api/posts/${String(postId)}/repost`
        : `${API_URL}/api/posts/${String(postId)}/repost`;
      const method = isRetweeted ? "DELETE" : "POST";
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Repost failed");
      return res.json();
    },

    onMutate: async ({ isRetweeted }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Post>(key);
      if (!previous) return { previous: null };
      const optimisticPost: Post = {
        ...previous,
        reposted: !isRetweeted,
        repostsCount: Math.max(0, (previous.repostsCount ?? previous.retweetedBy?.length ?? 0) + (isRetweeted ? -1 : 1)),
      };
      queryClient.setQueryData(key, optimisticPost);
      if (currentUserId && optimisticPost?.userId !== currentUserId) {
        updateFirstPageFeed({
          queryClient,
          action: "Tweets",
          currentUserId,
          postId,
          isRemoving: isRetweeted,
        });
      }
      return { previous };
    },

    onError: (_err, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },

    onSuccess: (data) => {
      const prev = queryClient.getQueryData<Post>(key);
      if (prev != null) {
        const merged: Post = {
          ...prev,
          reposted: data.reposted,
          repostsCount: data.repostsCount ?? prev.repostsCount,
        };
        queryClient.setQueryData(key, merged);
        onUpdate?.(merged);
      }
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      queryClient.invalidateQueries({ queryKey: ["feed"], refetchType: "active" });
    },
  });
};
