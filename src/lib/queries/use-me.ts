"use client";

import { useQuery } from "@tanstack/react-query";
import { meApi, type ApiMe } from "@/lib/api/client";
import { queryKeys } from "./keys";

/** The authenticated account read, seeded by the server-rendered app shell. */
export function useMe(initialData: ApiMe) {
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: meApi.get,
    initialData,
  });
}
