import { useQuery } from "@tanstack/react-query";
import { postBatcher } from "../batcher/postBatcher.tsx";
export const usePost = (id: string | number) =>
  useQuery({
    queryKey: ["post", id],
    queryFn: () => postBatcher.fetch(String(id)),
    enabled: id != null && String(id).length > 0,
    staleTime: 1000 * 60 * 5,
  });
