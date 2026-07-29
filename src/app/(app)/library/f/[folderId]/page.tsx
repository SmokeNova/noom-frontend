import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getFolderById } from "@/lib/mock-data";
import { LibraryView } from "@/components/library/library-view";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ folderId: string }>;
}): Promise<Metadata> {
  const { folderId } = await params;
  const folder = getFolderById(folderId);
  return { title: folder ? folder.name : "Folder" };
}

export default async function LibraryFolderPage({
  params,
  searchParams,
}: {
  params: Promise<{ folderId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { folderId } = await params;
  const folder = getFolderById(folderId);
  if (!folder) notFound();

  return <LibraryView folderId={folderId} searchParams={searchParams} />;
}
