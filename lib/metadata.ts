import { cache } from "react";
import type { Metadata } from "next";
import { fetchNoteById } from "@/lib/api";

export const SITE_NAME = "NoteHub";
export const SITE_DESCRIPTION =
  "NoteHub is a simple and efficient app for creating, organizing and searching personal notes.";

const OG_IMAGE_URL =
  "https://ac.goit.global/fullstack/react/notehub-og-meta.jpg";

const MAX_DESCRIPTION_LENGTH = 160;

const getSiteUrl = () => {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  // Set automatically on Vercel, without the protocol.
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL)
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
};

export const SITE_URL = getSiteUrl();

type PageMetadataParams = {
  title: string;
  description: string;
  path: string;
};

export const createOpenGraph = ({
  title,
  description,
  path,
}: PageMetadataParams): Metadata["openGraph"] => ({
  title,
  description,
  url: path,
  siteName: SITE_NAME,
  type: "website",
  images: [{ url: OG_IMAGE_URL, alt: SITE_NAME }],
});

export const createPageMetadata = ({
  title,
  description,
  path,
}: PageMetadataParams): Metadata => {
  const fullTitle = title === SITE_NAME ? title : `${title} | ${SITE_NAME}`;

  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: createOpenGraph({ title: fullTitle, description, path }),
  };
};

// Axios requests aren't memoized by Next.js, so cache() lets generateMetadata
// and the page share one request.
export const getNote = cache(fetchNoteById);

const toDescription = (content: string) => {
  const text = content.replace(/\s+/g, " ").trim();
  return text.length > MAX_DESCRIPTION_LENGTH
    ? `${text.slice(0, MAX_DESCRIPTION_LENGTH - 1).trimEnd()}…`
    : text;
};

export const getNoteMetadata = async (id: string): Promise<Metadata> => {
  const path = `/notes/${id}`;

  try {
    const note = await getNote(id);
    return createPageMetadata({
      title: note.title,
      description:
        toDescription(note.content ?? "") ||
        `${note.tag} note in ${SITE_NAME}.`,
      path,
    });
  } catch {
    // The page shows its own error message, so metadata must not break it.
    return createPageMetadata({
      title: "Note details",
      description: `View note details in ${SITE_NAME}.`,
      path,
    });
  }
};
