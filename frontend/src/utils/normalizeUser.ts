import type { User } from "../types/User.ts";

/** Відповідь бекенду (UserPublicDTO тощо) */
type ApiUser = {
  id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  username?: string;
  avatarUrl?: string;
  backgroundImg?: string;
  displayName?: string;
  profilePictureUrl?: string;
  bio?: string;
  createdAt?: string;
  posts?: unknown[];
  followers?: unknown[];
  following?: unknown[];
  followersCount?: number;
  followingCount?: number;
  postsCount?: number;
  [key: string]: unknown;
};

/** Приводить користувача з API до формату фронту (User) */
export function normalizeUser(api: ApiUser | null | undefined): User {
  if (!api) {
    return defaultUser();
  }
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const nameFromFirstLast = [api.firstName, api.lastName].filter(Boolean).join(" ").trim();
  const displayName =
    (str(api.displayName) || nameFromFirstLast) || str(api.email) || "";
  const profilePictureUrl = str(api.profilePictureUrl) || str(api.avatarUrl) || "";
  const bannerImageUrl = str(api.bannerImageUrl) || str(api.backgroundImg) || "";
  return {
    id: api.id,
    username: str(api.username) || str(api.email) || "",
    email: str(api.email) || "",
    displayName,
    bio: str(api.bio) || "",
    createdAt: str(api.createdAt),
    posts: Array.isArray(api.posts)
      ? (api.posts as (number | string)[])
      : (typeof api.postsCount === "number" ? Array(api.postsCount).fill(0) : []),
    replies: [],
    likedPosts: [],
    bookmarkedPosts: [],
    followers: Array.isArray(api.followers)
      ? (api.followers as (number | string)[])
      : (typeof api.followersCount === "number" ? Array(api.followersCount).fill(0) : []),
    following: Array.isArray(api.following)
      ? (api.following as (number | string)[])
      : (typeof api.followingCount === "number" ? Array(api.followingCount).fill(0) : []),
    retweets: [],
    profilePictureUrl,
    bannerImageUrl,
    pinnedPostId: null,
    verified: false,
  };
}

function defaultUser(): User {
  return {
    id: 0,
    username: "",
    email: "",
    displayName: "",
    bio: "",
    createdAt: "",
    posts: [],
    replies: [],
    likedPosts: [],
    bookmarkedPosts: [],
    followers: [],
    following: [],
    retweets: [],
    profilePictureUrl: "",
    bannerImageUrl: "",
    pinnedPostId: null,
    verified: false,
  };
}
