import { useUser } from "../../hooks/queries/useUser.tsx";
import type { FeedType } from "../../types/FeedType.ts";

type NoContentYetProps = {
  tabType: FeedType;
  userId?: number | string;
};

export type NoContentYetMessageType = {};

export function NoContentMessage({ tabType, userId }: NoContentYetProps) {
  const { data: user } = useUser(userId ?? -1);

  const shouldShowUsername = () => {
    switch (tabType) {
      case "Bookmarks":
      case "Notifications":
      case "Following":
      case "For You":
        return false;
      default:
        return true;
    }
  };

  const displayUser = shouldShowUsername() && user?.username ? "@" + user.username : "";

  function determineTabName() {
    switch (tabType) {
      case "For You":
        return "Welcome to your feed";
      case "Tweets":
        return "hasn't tweeted";
      case "Media":
        return "hasn't posted any media";
      case "Bookmarks":
        return "Save Tweets for later";
      case "Liked":
        return "hasn't liked any tweets";
      case "Notifications":
        return "Join the conversation";
      case "Replies":
        return "hasn't replied to any tweets";
      case "Following":
        return "Nothing to see here - yet";
      default:
        return "Nothing here yet";
    }
  }

  function determineSubMessage() {
    switch (tabType) {
      case "For You":
        return "Sign in with Google to see posts from people you follow.";
      case "Tweets":
        return "Once they do, you'll find those posts here";
      case "Media":
        return "Once they do, you'll find those posts here";
      case "Bookmarks":
        return "Don't let the good ones fly away! Bookmark tweets to easily find them again in the future";
      case "Liked":
        return "Once they do, you'll find those posts here";
      case "Notifications":
        return "When someone on X interacts with your content, you'll find it here";
      case "Replies":
        return "Once they do, you'll find those posts here";
      case "Following":
        return "When you follow someone, their Tweets will show up here.";
      default:
        return "Sign in to get started.";
    }
  }

  return (
    <div className="w-full h-full flex flex-col justify-center items-center my-4">
      <div className="h-auto w-2/3 flex flex-col gap-2 justify-center items-center">
        {false ? (
          <p className="text-twitterText text-center font-bold text-2xl">
            {determineTabName()}
          </p>
        ) : (
          tabType && (
            <>
              <img
                className="h-auto max-w-[200px]"
                src={`/images/no-${String(tabType).replace(/\s+/g, "-")}.png`}
                alt=""
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
              <p className="text-twitterText text-center font-bold text-2xl">
                {displayUser ? `${displayUser} ` : ""}{determineTabName()}
              </p>
              <p className="text-twitterTextAlt text-center">
                {determineSubMessage()}
              </p>
            </>
          )
        )}
      </div>
    </div>
  );
}
