import type { PostMedia } from "./PostMedia.ts";

export type Post = {
  id: number | string;
  userId: number | string;
  text: string;
  createdAt: string;
  likedBy: (number | string)[];
  bookmarkedBy: (number | string)[];
  parentId?: number | string;
  replies: (number | string)[];
  retweetedBy: (number | string)[];
  postMedia: PostMedia[];
  pollId?: number;
  pollExpiryTimeStamp: string;
};
