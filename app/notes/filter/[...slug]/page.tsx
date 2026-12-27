import {
  QueryClient,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchNotes } from "@/lib/api";
import { createPageMetadata } from "@/lib/metadata";
import { NOTE_TAGS, type NoteTag } from "@/types/note";
import NotesClient from "./Notes.client";

type Props = {
  params: Promise<{ slug: string[] }>;
};

const isNoteTag = (value: string): value is NoteTag =>
  (NOTE_TAGS as readonly string[]).includes(value);

const parseFilter = (slug: string[]): NoteTag | "all" => {
  const [filter] = slug;

  if (slug.length > 1 || (filter !== "all" && !isNoteTag(filter))) {
    notFound();
  }

  return filter;
};

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { slug } = await params;
  const filter = parseFilter(slug);

  return createPageMetadata({
    title: filter === "all" ? "All notes" : `${filter} notes`,
    description:
      filter === "all"
        ? "Browse, search and manage all your notes in NoteHub."
        : `Browse, search and manage your notes tagged "${filter}" in NoteHub.`,
    path: `/notes/filter/${filter}`,
  });
};

const FilteredNotes = async ({ params }: Props) => {
  const { slug } = await params;
  const filter = parseFilter(slug);

  // The backend doesn't know the "all" tag, so we don't send a tag at all.
  const tag = filter === "all" ? undefined : filter;

  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["notes", filter, 1, ""],
    queryFn: () => fetchNotes({ page: 1, perPage: 12, search: "", tag }),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NotesClient key={filter} tag={tag} />
    </HydrationBoundary>
  );
};

export default FilteredNotes;
