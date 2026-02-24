import { useInfiniteQuery, type InfiniteData } from "@tanstack/react-query";
import type { FeedType } from "../../types/FeedType.ts";
import { API_URL } from "../../constants/env.ts";

export type FeedPage = {
  posts: string[];
  nextCursor: number | null;
};

/** userId — тільки для стрічки профілю; для "For You" / "Following" не передавати */
export const useInfiniteFeed = (type: FeedType, userId?: number | string) => {
  return useInfiniteQuery<
    FeedPage,
    Error,
    InfiniteData<FeedPage>,
    [string, FeedType, (number | string)?],
    number
  >({
    queryKey: ["feed", type, userId],
    queryFn: async ({ pageParam = 0 }) => {
      const url = new URL(`${API_URL}/api/feed/get-feed-page`);
      url.searchParams.set("type", type);
      url.searchParams.set("cursor", pageParam.toString());
      url.searchParams.set("limit", "10");
      if (userId != null && String(userId).trim() !== "") {
        url.searchParams.set("userId", String(userId));
      }

      const token = localStorage.getItem("jwt");
      const res = await fetch(url.toString(), {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Failed to fetch paginated post IDs");

      const response = await res.json();
      console.log("INFINITE PAGE RES: ", response);
      return response;
    },
    initialPageParam: type === "For You" ? 0 : Date.now() + 60_000,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    staleTime: 1000 * 60,
  });
};
