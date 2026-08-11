"use client";

import { createContext, useContext } from "react";
import type { Folder } from "@/lib/types";

/**
 * The folders a finished take can be filed into, resolved by `/record`'s layout
 * and read by the save screen.
 *
 * A context for the same reason `TranscriptPreferenceProvider` is one: the page
 * below is a Client Component and `/record` is outside the app shell, so
 * without this the picker would have to fetch the tree from the browser — an
 * authenticated round trip, on a screen whose whole job is to get an upload
 * started, for data the layout above already read while checking the session.
 *
 * Flattened depth-first so a `<Select>` of destinations reads in tree order,
 * and `depth` survives so the options can be indented into their parents.
 */
const RecordingFoldersContext = createContext<Folder[]>([]);

export function RecordingFoldersProvider({
  folders,
  children,
}: {
  folders: Folder[];
  children: React.ReactNode;
}) {
  return (
    <RecordingFoldersContext.Provider value={folders}>{children}</RecordingFoldersContext.Provider>
  );
}

export function useRecordingFolders(): Folder[] {
  return useContext(RecordingFoldersContext);
}
