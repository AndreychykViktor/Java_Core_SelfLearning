import { useInfiniteQuery, type InfiniteData } from "@tanstack/react-query";
import type { FeedType } from "../../types/FeedType.ts";
import { API_URL } from "../../constants/env.ts";

export type FeedPage = {
  posts: string[];
  nextCursor: number | null;
};

const FAKE_USER_ID = "00000000-0000-0000-0000-000000000000";

export type UseInfiniteFeedOptions = {
  enabled?: boolean;
};

/** userId — тільки для стрічки профілю; для "For You" / "Following" не передавати */
export const useInfiniteFeed = (
  type: FeedType,
  userId?: number | string,
  options?: UseInfiniteFeedOptions
) => {
  const raw = userId != null && String(userId).trim() !== "" ? String(userId) : undefined;
  const effectiveUserId = raw && raw !== FAKE_USER_ID ? raw : undefined;
  return useInfiniteQuery<
    FeedPage,
    Error,
    InfiniteData<FeedPage>,
    [string, FeedType, (number | string)?],
    number
  >({
    queryKey: ["feed", type, effectiveUserId],
    queryFn: async ({ pageParam = 0 }) => {
      const url = new URL(`${API_URL}/api/feed/get-feed-page`);
      url.searchParams.set("type", type);
      url.searchParams.set("cursor", pageParam.toString());
      url.searchParams.set("limit", "10");
      if (effectiveUserId) {
        url.searchParams.set("userId", effectiveUserId);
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
    // Використовуємо cursor як індекс сторінки (0, 10, 20, ...),
    // тому стартове значення завжди 0, щоб уникнути переповнення int на бекенді.
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    staleTime: 1000 * 60,
    enabled: options?.enabled !== false,
  });
};
