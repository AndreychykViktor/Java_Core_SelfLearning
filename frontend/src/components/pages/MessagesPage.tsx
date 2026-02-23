import { useContext, useEffect } from "react";
import { HeaderContentContext } from "../../context/HeaderContentProvider.tsx";

function MessagesPage() {
  const { setHeaderContent } = useContext(HeaderContentContext);

  useEffect(() => {
    setHeaderContent("Messages");
  }, [setHeaderContent]);

  return (
    <div className="flex flex-col h-full w-full flex-grow xl:border-x border-twitterBorder overflow-y-auto">
      <div className="flex flex-col items-center justify-center flex-grow text-twitterTextAlt p-4">
        <p className="text-lg">Messages</p>
        <p className="text-sm mt-2">Choose a conversation or start a new one.</p>
      </div>
    </div>
  );
}

export default MessagesPage;
