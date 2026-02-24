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
  /** З бекенду (PostDto): чи лайкнув поточний користувач */
  liked?: boolean;
  /** З бекенду (PostDto): чи збережено в закладки */
  saved?: boolean;
  /** З бекенду (PostDto): чи зрепостив поточний користувач */
  reposted?: boolean;
  /** З бекенду: кількість коментарів (для відображення) */
  commentsCount?: number;
  likesCount?: number;
  repostsCount?: number;
  /** Ім'я автора з API (для відображення до завантаження user) */
  authorDisplayName?: string;
  /** Аватар автора з API */
  authorAvatarUrl?: string;
}
