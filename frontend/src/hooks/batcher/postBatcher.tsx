import { create, windowScheduler } from "@yornaath/batshit";
import type { Post } from "../../types/Post.ts";
import { API_URL } from "../../constants/env.ts";

export const postBatcher = create<Post, string>({
  fetcher: async (ids: string[]) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("jwt") : null;
    const res = await fetch(`${API_URL}/api/posts/get-posts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(ids),
    });

    if (!res.ok) throw new Error("Failed to fetch posts");
    return await res.json();
  },

  resolver: (results, id) => {
    if (!Array.isArray(results)) {
      throw new Error("Expected array of posts");
    }
    const match = results.find((p) => String(p.id) === id);
    if (!match) throw new Error("Post not found for id: " + id);
    return match;
  },

  scheduler: windowScheduler(10),
});
