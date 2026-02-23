import { useQuery } from "@tanstack/react-query";
import { notificationBatcher } from "../batcher/notificationBatcher.tsx";
export const useNotification = (id: string | number) =>
  useQuery({
    queryKey: ["notification", id],
    queryFn: () => notificationBatcher.fetch(String(id)),
    enabled: id != null && String(id).length > 0,
    staleTime: 1000 * 60 * 5,
  });
