import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { User } from "../../types/User.ts";
import { API_URL } from "../../constants/env.ts";

type FollowParams = { currentlyFollowing: boolean };

export const useFollowUser = (
  followerId: (number | string) | undefined,
  followedId: (number | string) | undefined,
  { onUpdate }: { onUpdate?: (updatedFollowed: User) => void } = {}
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ currentlyFollowing }: FollowParams): Promise<User> => {
      if (followedId == null) throw new Error("Missing user ID");
      const token = localStorage.getItem("jwt");
      const url = `${API_URL}/api/follow/${followedId}`;
      const res = await fetch(url, {
        method: currentlyFollowing ? "DELETE" : "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Follow toggle failed");
      return {} as User;
    },

    onMutate: async ({ currentlyFollowing }) => {
      await queryClient.cancelQueries({ queryKey: ["user", followedId] });

      const previous = queryClient.getQueryData<User>(["user", followedId]);
      if (!previous) return { previous: null };

      const prevFollowers = previous.followers ?? [];
      const newFollowers = currentlyFollowing
        ? prevFollowers.filter((id) => id !== followerId)
        : [...prevFollowers, followerId!];

      const optimisticFollowed: User = {
        ...previous,
        followers: newFollowers,
      };

      queryClient.setQueryData(["user", followedId], optimisticFollowed);
      return { previous };
    },

    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["user", followedId], context.previous);
      }
    },

    onSuccess: (updatedFollowed) => {
      queryClient.setQueryData<User>(
        ["user", updatedFollowed.id],
        updatedFollowed
      );
      onUpdate?.(updatedFollowed);

      queryClient.invalidateQueries({
        queryKey: ["feed", "Following", followerId],
      });
      queryClient.invalidateQueries({ queryKey: ["user", followedId] });
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    },
  });
};
