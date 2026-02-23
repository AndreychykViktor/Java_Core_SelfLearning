import { useQuery } from "@tanstack/react-query";
import { userBatcher } from "../batcher/userBatcher.tsx";

export const useUser = (id: number | string | undefined) =>
  useQuery({
    queryKey: ["user", id],
    queryFn: () => userBatcher.fetch(String(id)),
    enabled: id != null && id !== "" && id !== -1,
    staleTime: 1000 * 60 * 5,
  });
