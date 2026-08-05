"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  transcriptsApi,
  watchTranscriptApi,
  type ApiTranscript,
} from "@/lib/api/client";
import { extractAudio, ExtractAudioError } from "@/lib/media/extract-audio";

/**
 * How often a `generating` transcript is re-read.
 *
 * Five seconds, against comments' fifteen, and the difference is what the user
 * is doing: a comment thread is ambient, but somebody who just pressed
 * "Generate transcript" is watching the spinner. A generation takes ~10 s, so
 * this is two or three polls per run rather than a background drip.
 *
 * Polling **stops by itself** the moment the status settles — see
 * `refetchInterval` below — so a failed run does not leave a tab asking forever.
 */
const POLL_INTERVAL_MS = 5_000;

export const transcriptKey = (videoId: string) => ["transcript", videoId] as const;
export const watchTranscriptKey = (slug: string) => ["watch-transcript", slug] as const;

/** The owner's read. Polls only while something is being generated. */
export function useTranscript(videoId: string, enabled = true) {
  return useQuery({
    queryKey: transcriptKey(videoId),
    queryFn: () => transcriptsApi.get(videoId),
    enabled,
    refetchInterval: (query) =>
      query.state.data?.status === "generating" ? POLL_INTERVAL_MS : false,
  });
}

/**
 * The viewer's read, behind the access guard.
 *
 * No polling: a viewer sees a transcript or does not, and `hasTranscript` on
 * the watch payload already told the page which. Only the owner can put one
 * there, and they are not on this page.
 */
export function useWatchTranscript(slug: string, enabled: boolean) {
  return useQuery({
    queryKey: watchTranscriptKey(slug),
    queryFn: () => watchTranscriptApi.get(slug),
    enabled,
  });
}

/**
 * Generate (or regenerate) a transcript for a video the caller owns.
 *
 * The whole extraction happens here rather than on the server, and the mutation
 * takes the **recording** rather than audio: the caller has a playback URL and
 * nothing else, and making every call site remember to extract first is how one
 * of them ends up POSTing 95 MB.
 *
 * The cache is seeded with the 202's `generating` body on success, so the panel
 * switches to its spinner without waiting for the first poll.
 */
export function useGenerateTranscript(videoId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      source,
      onProgress,
    }: {
      /** The recording — a `Blob`, or a URL to fetch one from. */
      source: Blob | string;
      onProgress?: (stage: "downloading" | "extracting" | "uploading", progress: number) => void;
    }) => {
      let video: Blob;
      if (typeof source === "string") {
        onProgress?.("downloading", 0);
        const response = await fetch(source);
        if (!response.ok) {
          throw new ExtractAudioError("failed", "Couldn't fetch the recording.");
        }
        video = await response.blob();
        onProgress?.("downloading", 1);
      } else {
        video = source;
      }

      const audio = await extractAudio(video, {
        onProgress: (p) => onProgress?.("extracting", p),
      });

      onProgress?.("uploading", 0);
      return transcriptsApi.create(videoId, audio);
    },

    onSuccess: (transcript) => {
      queryClient.setQueryData<ApiTranscript>(transcriptKey(videoId), transcript);
    },
  });
}

export function useDeleteTranscript(videoId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => transcriptsApi.remove(videoId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: transcriptKey(videoId) }),
  });
}
