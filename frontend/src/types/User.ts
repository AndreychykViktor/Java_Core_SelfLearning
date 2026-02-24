export type User = {
  id: number | string;
  username: string;
  email: string;
  displayName: string;
  bio: string;
  createdAt: string;
  posts: (number | string)[];
  replies: (number | string)[];
  likedPosts: (number | string)[];
  bookmarkedPosts: (number | string)[];
  followers: (number | string)[];
  following: (number | string)[];
  retweets: (number | string)[];
  profilePictureUrl: string;
  bannerImageUrl: string;
  pinnedPostId: number | string | null;
  verified: boolean;
};
