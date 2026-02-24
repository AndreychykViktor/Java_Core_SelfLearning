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

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function isValidUuid(s: string | undefined): boolean {
  return typeof s === "string" && UUID_REGEX.test(s.trim());
}

function ProfilePage() {
  const tabs: FeedType[] = ["Tweets", "Replies", "Liked", "Media"];
  const [activeTab, setActiveTab] = useState<FeedType>("Tweets");

  const { ID } = useParams();
  const pageUserId = ID ?? "";
  const { setHeaderContent } = useContext(HeaderContentContext);
  const { data: currentUser } = useCurrentUser();

  const { data: pageUser } = useUser(pageUserId === "me" ? undefined : pageUserId);
  const profileUserId =
    pageUserId === "me" ? currentUser?.id : (pageUser?.id ?? (pageUserId?.toString().trim() ? pageUserId : undefined));
  const feedUserId = profileUserId ?? (isValidUuid(pageUserId) ? pageUserId : undefined) ?? FAKE_USER_ID;
  const effectivePageUser = pageUserId === "me" ? currentUser ?? undefined : pageUser;

  const hasRealProfileUser = Boolean(
    pageUserId === "me" ? currentUser?.id : pageUser?.id
  );
  const canLoadFeed = hasRealProfileUser || (pageUserId !== "me" && isValidUuid(pageUserId));
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading: feedLoading } =
    useInfiniteFeed(activeTab, feedUserId, { enabled: canLoadFeed });
  const userLoading = pageUserId === "me" ? currentUser === undefined : (pageUserId !== "" && pageUser === undefined);
  const isLoading = feedLoading || (!hasRealProfileUser && userLoading);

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
    if (effectivePageUser) {
      setHeaderContent(
        <div className="flex flex-col gap-0.5 justify-center w-full">
          <p>{effectivePageUser.displayName}</p>
          <div className="flex items-center gap-1 text-sm text-twitterTextAlt">
            <p>{(effectivePageUser.posts ?? []).length}</p>
            <p>Posts</p>
          </div>
        </div>
      );
    }
  }, [effectivePageUser, setHeaderContent]);

  return (
    <div className="flex flex-col h-full w-full flex-grow xl:border-x border-twitterBorder scrollbar-blue overflow-y-auto">
      <ProfilePageOverview pageUser={effectivePageUser} />

      <div className="">
        <TabList
          tabs={tabs}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />
      </div>

      <div className="">
        {activeTab == "Tweets" && effectivePageUser?.pinnedPostId != null && (
          <Tweet
            postType="TweetFeedPost"
            postId={effectivePageUser.pinnedPostId}
            isPinned={true}
          />
        )}
        <Feed
          userId={effectivePageUser?.id}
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
