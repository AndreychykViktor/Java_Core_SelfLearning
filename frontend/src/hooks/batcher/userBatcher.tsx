import { create, windowScheduler } from "@yornaath/batshit";
import type { User } from "../../types/User.ts";
import { API_URL } from "../../constants/env.ts";
import { normalizeUser } from "../../utils/normalizeUser.ts";

export const userBatcher = create<User, string>({
  fetcher: async (ids: string[]) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("jwt") : null;
    const res = await fetch(`${API_URL}/api/users/get-users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(ids),
    });

    if (!res.ok) throw new Error("Failed to fetch users");
    const raw = await res.json();
    const list: User[] = Array.isArray(raw)
      ? raw.map((u: unknown) => normalizeUser(u as Parameters<typeof normalizeUser>[0]))
      : [];
    // batshit fetcher is typed as Promise<User> but actually expects batch array
    return list as never;
  },

  resolver: (results, id) => {
    if (!Array.isArray(results)) {
      throw new Error("Expected array of users");
    }
    const match = results.find((u) => String(u.id) === id);
    if (!match) throw new Error("User not found for id: " + id);
    return match;
  },

  scheduler: windowScheduler(10),
});
