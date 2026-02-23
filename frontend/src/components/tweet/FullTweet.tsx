import { useParams } from "react-router-dom";
import { usePost } from "../../hooks/queries/usePost.tsx";
import ComposeTweet from "../input/ComposeTweet.tsx";
import Feed from "../feed/Feed.tsx";
import { useContext, useEffect } from "react";
import { HeaderContentContext } from "../../context/HeaderContentProvider.tsx";
import Tweet from "./Tweet.tsx";
import { useCurrentUser } from "../../hooks/auth/useCurrentUser.tsx";

function FullTweet() {
  const { postId } = useParams();
  const { data: currentUser } = useCurrentUser();

  if (!postId || postId.length < 10) {
    return <div className="text-white">Invalid post ID.</div>;
  }

  const { data: post } = usePost(postId);

  const { setHeaderContent } = useContext(HeaderContentContext);
  useEffect(() => {
    if (post) {
      setHeaderContent(<p>{post.parentId ? "Thread" : "Tweet"}</p>);
      console.log("Post in render:", post.bookmarkedBy);
    }
  }, [post]);

  //make this a page?
  return (
    <div className="flex flex-col h-full w-full grow scrollbar-blue overflow-y-auto text-white xl:border-x border-twitterBorder">
      {post && (
        <>
          <Tweet key={postId} postType={"MainPost"} postId={postId} />

          {currentUser && <ComposeTweet parentId={post.id} />}

          {post && post.replies?.length > 0 && (
            <Feed
              key={post.replies.length}
              postIdsArray={(post.replies as unknown) as string[]}
              reverseFeed={true}
            />
          )}
        </>
      )}
    </div>
  );
}

export default FullTweet;
