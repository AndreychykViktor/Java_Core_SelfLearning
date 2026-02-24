import { useInfiniteQuery } from "@tanstack/react-query";
import { API_URL } from "../../constants/env.ts";

type UserPage = {
  users: string[];
  nextCursor: number | null;
};

export function useInfiniteUsers() {
  return useInfiniteQuery<UserPage, Error>({
    queryKey: ["discoverUsers"],
    queryFn: async ({ pageParam = 0 }) => {
      const token = typeof window !== "undefined" ? localStorage.getItem("jwt") : null;
      const cursor = typeof pageParam === "number" ? pageParam : 0;
      const res = await fetch(
        `${API_URL}/api/users/get-discover?cursor=${cursor}&limit=20`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      if (!res.ok) throw new Error("Failed to fetch users");
      const result = await res.json();
      return result;
    },
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    initialPageParam: 0,
  });
}
