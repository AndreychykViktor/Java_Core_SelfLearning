import { usePost } from "../../../hooks/queries/usePost.tsx";
import { useUser } from "../../../hooks/queries/useUser.tsx";
import { DropdownMenuEllipsis } from "../../modal/dropdown/DropdownMenuEllipsis.tsx";
import { UserHoverCardTrigger } from "../../modal/hover_card/UserHoverCardTrigger.tsx";
import DisplayNameComponent from "../../user/DisplayNameComponent.tsx";
import UsernameComponent from "../../user/UsernameComponent.tsx";
import { TweetCreatedAgo } from "../TweetCreatedAgo.tsx";

type PostUserCardProps = {
  postId: number | string;
  mainPost?: boolean;
  isReplyFeedPost?: boolean;
  postUserId?: number | string;
  isModal?: boolean;
  authorDisplayName?: string;
  authorAvatarUrl?: string;
};

export function PostUserCard({
  postId,
  postUserId,
  mainPost,
  isModal,
  authorDisplayName: authorNameFromPost,
  authorAvatarUrl: _authorAvatarUrl,
}: PostUserCardProps) {
  const { data: post } = usePost(postId);

  const { data: postUser } = useUser(postUserId != null && postUserId !== "" && postUserId !== -1 ? postUserId : undefined);

  const displayName = postUser?.displayName ?? authorNameFromPost;

  const hasAuthorInfo = !!postUser || !!displayName;

  return (
    <>
      <div
        className={`flex ${
          mainPost ? "flex-col" : "justify-between"
        } text-twitterText w-full`}
      >
        {hasAuthorInfo && (
          <div className="flex w-full justify-between">
            <div className="flex gap-1 w-full min-w-0 h-fit overflow-hidden">
              <UserHoverCardTrigger userId={String(postUserId ?? "")}>
                <div className="flex gap-1 min-w-0 h-fit items-center">
                  <div className="font-bold truncate min-w-0">
                    {postUser ? (
                      <DisplayNameComponent
                        user={postUser}
                        truncate={!mainPost}
                      />
                    ) : (
                      <span className="truncate">{displayName}</span>
                    )}
                  </div>
                </div>
              </UserHoverCardTrigger>
              {postUser && (
                <UserHoverCardTrigger userId={String(postUserId ?? "")}>
                  <div className="text-twitterTextAlt text-md truncate min-w-0">
                    <UsernameComponent truncate={!mainPost} user={postUser} />
                  </div>
                </UserHoverCardTrigger>
              )}

              <TweetCreatedAgo
                open={!mainPost && !!post}
                createdAt={post?.createdAt}
              />

            </div>

            {!isModal && (
              <div className="flex-shrink-0 pl-2">
                <DropdownMenuEllipsis postId={postId} mainPost={mainPost} />
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
