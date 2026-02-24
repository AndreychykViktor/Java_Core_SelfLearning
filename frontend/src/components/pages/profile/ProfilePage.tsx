import { useContext, useEffect, useMemo, useState } from "react";
import ProfilePageOverview from "./ProfilePageOverview.tsx";
import TabList from "../TabList.tsx";
import { useParams } from "react-router-dom";
import Feed from "../../feed/Feed.tsx";
import { HeaderContentContext } from "../../../context/HeaderContentProvider.tsx";
import { useUser } from "../../../hooks/queries/useUser.tsx";
import { useInfiniteFeed } from "../../../hooks/queries/useInfiniteFeed.tsx";
import { useCurrentUser } from "../../../hooks/auth/useCurrentUser.tsx";
import type { FeedType } from "../../../types/FeedType.ts";
import Tweet from "../../tweet/Tweet.tsx";

const FAKE_USER_ID = "00000000-0000-0000-0000-000000000000";

function ProfilePage() {
  const tabs: FeedType[] = ["Tweets", "Replies", "Liked", "Media"];
  const [activeTab, setActiveTab] = useState<FeedType>("Tweets");

  const { ID } = useParams();
  const pageUserId = ID ?? "";
  const { setHeaderContent } = useContext(HeaderContentContext);
  const { data: currentUser } = useCurrentUser();

  const { data: pageUser } = useUser(pageUserId);
  const profileUserId = pageUser?.id ?? (pageUserId?.toString().trim() ? pageUserId : undefined);
  const isOwnProfile = Boolean(
    currentUser != null && profileUserId != null && String(currentUser.id) === String(profileUserId)
  );
  const feedUserId = isOwnProfile ? (profileUserId ?? FAKE_USER_ID) : FAKE_USER_ID;

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useInfiniteFeed(activeTab, feedUserId);

  const postIds = useMemo(() => {
    const seen = new Set<string>();
    return (
      data?.pages.flatMap((page) =>
        (page.posts ?? []).filter((id) => {
          if (seen.has(id)) return false;
          seen.add(id);
          return true;
        })
      ) ?? []
    );
  }, [data]);

  useEffect(() => {
    if (pageUser) {
      setHeaderContent(
        <div className="flex flex-col gap-0.5 justify-center w-full">
          <p>{pageUser.displayName}</p>
          <div className="flex items-center gap-1 text-sm text-twitterTextAlt">
            <p>{(pageUser.posts ?? []).length}</p>
            <p>Posts</p>
          </div>
        </div>
      );
    }
  }, [pageUser]);

  return (
    <div className="flex flex-col h-full w-full flex-grow xl:border-x border-twitterBorder scrollbar-blue overflow-y-auto">
      <ProfilePageOverview pageUser={pageUser} />

      <div className="">
        <TabList
          tabs={tabs}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />
      </div>

      <div className="">
        {activeTab == "Tweets" && pageUser?.pinnedPostId != null && (
          <Tweet
            postType="TweetFeedPost"
            postId={pageUser.pinnedPostId}
            isPinned={true}
          />
        )}
        <Feed
          userId={pageUser?.id}
          isLoading={isLoading}
          key={activeTab}
          postIdsArray={postIds}
          fetchNextPage={fetchNextPage}
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          tabType={activeTab}
        />
      </div>
    </div>
  );
}

export default ProfilePage;
