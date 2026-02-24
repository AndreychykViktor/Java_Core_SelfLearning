import type { Post } from "../types/Post.ts";
import type { PostMedia } from "../types/PostMedia.ts";

/** Відповідь бекенду (PostDto): content, author (UserSummaryDto), liked, saved */
type ApiPost = {
  id: string;
  content?: string;
  text?: string;
  imageUrl?: string;
  author?: { id: string; firstName?: string; lastName?: string; avatarUrl?: string };
  userId?: string;
  createdAt?: string;
  likesCount?: number;
  commentsCount?: number;
  repostsCount?: number;
  quotesCount?: number;
  liked?: boolean;
  saved?: boolean;
  reposted?: boolean;
  parentId?: string;
  replies?: unknown[];
  postMedia?: unknown[];
  [key: string]: unknown;
};

/** Приводить пост з API до формату фронту (Post) */
export function normalizePost(api: ApiPost | null | undefined): Post {
  if (!api) {
    return defaultPost();
  }
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const userId = api.author?.id ?? api.userId ?? "";
  const author = api.author as { firstName?: string; lastName?: string; avatarUrl?: string } | undefined;
  const authorDisplayName =
    author && (author.firstName != null || author.lastName != null)
      ? [author.firstName, author.lastName].filter(Boolean).join(" ").trim()
      : undefined;
  const authorAvatarUrl = author?.avatarUrl ? str(author.avatarUrl) : undefined;
  const text = str(api.content ?? api.text);
  const createdAt =
    typeof api.createdAt === "string"
      ? api.createdAt
      : api.createdAt != null && typeof (api.createdAt as { toString?: () => string }).toString === "function"
        ? (api.createdAt as { toString: () => string }).toString()
        : "";

  let postMedia: PostMedia[] = [];
  if (Array.isArray(api.postMedia) && api.postMedia.length > 0) {
    postMedia = api.postMedia.map((m: unknown, i: number) => {
      const x = m as Record<string, unknown>;
      return {
        id: typeof x.id === "number" ? x.id : i,
        postId: typeof api.id === "string" ? 0 : (api.id as number),
        fileName: str(x.fileName ?? x.url),
        mimeType: str(x.mimeType),
        url: str(x.url ?? x.fileName),
        createdAt: str(x.createdAt),
      };
    });
  } else if (api.imageUrl) {
    postMedia = [
      {
        id: 0,
        postId: 0,
        fileName: "",
        mimeType: "image",
        url: str(api.imageUrl),
        createdAt: "",
      },
    ];
  }

  return {
    id: api.id,
    userId,
    text,
    createdAt,
    likedBy: [],
    bookmarkedBy: [],
    replies: Array.isArray(api.replies) ? (api.replies as (number | string)[]) : [],
    retweetedBy: [],
    postMedia,
    pollExpiryTimeStamp: "",
    liked: api.liked,
    saved: api.saved,
    reposted: api.reposted,
    parentId: api.parentId,
    commentsCount: typeof api.commentsCount === "number" ? api.commentsCount : undefined,
    likesCount: typeof api.likesCount === "number" ? api.likesCount : undefined,
    repostsCount: typeof api.repostsCount === "number" ? api.repostsCount : undefined,
    authorDisplayName: authorDisplayName || undefined,
    authorAvatarUrl: authorAvatarUrl || undefined,
  };
}

function defaultPost(): Post {
  return {
    id: "",
    userId: "",
    text: "",
    createdAt: "",
    likedBy: [],
    bookmarkedBy: [],
    replies: [],
    retweetedBy: [],
    postMedia: [],
    pollExpiryTimeStamp: "",
  };
}
