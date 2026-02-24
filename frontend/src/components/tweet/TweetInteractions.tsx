import InteractionButton from "../common/buttons/InteractionButton.tsx";
import { useModal } from "../../context/ModalProvider.tsx";
import { useLikePost } from "../../hooks/mutations/useLikePost.tsx";
import { useBookmarkPost } from "../../hooks/mutations/useBookmarkPost.tsx";
import { useRepostPost } from "../../hooks/mutations/useRepostPost.tsx";
import { useQueryClient } from "@tanstack/react-query";
import { usePost } from "../../hooks/queries/usePost.tsx";
import {
  getBookmarkOnUpdate,
  getLikeOnUpdate,
  getRepostOnUpdate,
} from "../../hooks/mutations/mutationHelpers/useMutationHelpers.tsx";
import { useCurrentUser } from "../../hooks/auth/useCurrentUser.tsx";
type PostInteractionComponentProps = {
  postId: number | string;
  showPadding?: boolean;
};

function TweetInteractions({
  postId,
  showPadding,
}: PostInteractionComponentProps) {
  const { data: currentUser } = useCurrentUser();
  const queryClient = useQueryClient();

  const { setModalType, setModalData } = useModal();
  const { data: post } = usePost(postId);

  const likeList =
    (post?.likedBy?.length ? post.likedBy : null) ??
    (typeof post?.likesCount === "number"
      ? post?.liked && currentUser?.id != null
        ? [currentUser.id, ...Array(Math.max(0, post.likesCount - 1)).fill(0)]
        : Array(post.likesCount).fill(0)
      : []);
  const bookmarkList =
    (post?.bookmarkedBy?.length ? post.bookmarkedBy : null) ??
    (post?.saved && currentUser?.id != null ? [currentUser.id] : []);
  const replyList =
    (post?.replies?.length ? post.replies : null) ??
    (typeof post?.commentsCount === "number" ? Array(post.commentsCount).fill(0) : []);
  const retweetedByList =
    (post?.retweetedBy?.length ? post.retweetedBy : null) ??
    (typeof post?.repostsCount === "number"
      ? post?.reposted && currentUser?.id != null
        ? [currentUser.id, ...Array(Math.max(0, post.repostsCount - 1)).fill(0)]
        : Array(post.repostsCount).fill(0)
      : []);

  const isLiked = post?.liked === true || likeList?.includes(currentUser?.id ?? -1);
  const isBookmarked = post?.saved === true || bookmarkList?.includes(currentUser?.id ?? -1);
  const isRetweeted = post?.reposted === true || retweetedByList?.includes(currentUser?.id ?? -1);

  const likeMutation = useLikePost(postId, currentUser?.id, {
    onUpdate: getLikeOnUpdate(postId, currentUser?.id, queryClient),
  });

  const bookmarkMutation = useBookmarkPost(postId, currentUser?.id, {
    onUpdate: getBookmarkOnUpdate(postId, currentUser?.id, queryClient),
  });

  const repostMutation = useRepostPost(postId, currentUser?.id, {
    onUpdate: getRepostOnUpdate(postId, currentUser?.id, queryClient),
  });

  const handleReplyModal = () => {
    if (!postId) return;
    setModalType("replying");
    setModalData({ mainId: postId });
  };

  return (
    <>
      <div
        className={`h-fit text-twitterTextAlt w-full flex items-center border-twitterBorder py-3 align-middle ${
          showPadding ? " justify-around border-y my-4" : " justify-between"
        }`}
      >
        <InteractionButton
          iconName="ChatBubbleOvalLeftIcon"
          buttonColor="notAColor"
          numberList={replyList}
          mutationFunction={handleReplyModal}
        />

        <InteractionButton
          iconName="ArrowPathRoundedSquareIcon"
          buttonColor="twitterGreen"
          numberList={retweetedByList}
          mutationFunction={() => repostMutation.mutate({ isRetweeted })}
        />

        <InteractionButton
          iconName="HeartIcon"
          buttonColor="twitterRed"
          numberList={likeList}
          mutationFunction={() => likeMutation.mutate({ isLiked })}
        />

        <InteractionButton
          iconName="BookmarkIcon"
          buttonColor="twitterBlue"
          numberList={bookmarkList}
          mutationFunction={() => bookmarkMutation.mutate({ isBookmarked })}
        />
      </div>
    </>
  );
}

export default TweetInteractions;
