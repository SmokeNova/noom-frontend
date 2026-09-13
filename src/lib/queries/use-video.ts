"use client";

import { useQuery } from "@tanstack/react-query";
import { videosApi } from "@/lib/api/client";
import { toVideo } from "@/lib/videos/to-video";
import type { Video } from "@/lib/types";
import { queryKeys } from "./keys";

/** One owner recording, seeded by the Server Component and refreshed on writes. */
export function useVideo(videoId: string, initialData: Video) {
  return useQuery({
    queryKey: queryKeys.video(videoId),
    queryFn: async () => toVideo(await videosApi.get(videoId)),
    initialData,
  });
}
