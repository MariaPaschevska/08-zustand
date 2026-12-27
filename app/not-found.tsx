import type { Metadata } from "next";
import { createOpenGraph, SITE_NAME } from "@/lib/metadata";
import css from "./page.module.css";

const description = "Sorry, the page you are looking for does not exist.";

export const metadata: Metadata = {
  title: "Page not found",
  description,
  openGraph: createOpenGraph({
    title: `Page not found | ${SITE_NAME}`,
    description,
    path: "/404",
  }),
};

const NotFound = () => {
  return (
    <div>
      <h1 className={css.title}>404 - Page not found</h1>
      <p className={css.description}>
        Sorry, the page you are looking for does not exist.
      </p>
    </div>
  );
};

export default NotFound;
