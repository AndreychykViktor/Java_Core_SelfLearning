import { useQuery } from "@tanstack/react-query";
import { API_URL } from "../../constants/env.ts";

export function useUserSearch(query: string) {
  return useQuery({
    queryKey: ["userSearch", query],
    queryFn: async () => {
      if (!query) return [];
      const token = typeof window !== "undefined" ? localStorage.getItem("jwt") : null;
      const res = await fetch(
        `${API_URL}/api/user/search?q=${encodeURIComponent(query)}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      if (!res.ok) throw new Error("Failed to fetch");
      const list = await res.json();
      return Array.isArray(list) ? list : [];
    },
    enabled: !!query.trim(),
    staleTime: 1000 * 10,
  });
}
