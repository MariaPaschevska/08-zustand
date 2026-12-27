# NoteHub

A web app for creating, searching and organizing personal notes, built with the Next.js App Router.

## Features

- Browse notes with pagination, keyword search and filtering by tag
- Preview a note in a modal or open it on its own page
- Create and delete notes
- Unfinished notes are saved as a draft in `localStorage` and restored after a page reload
- SEO metadata and Open Graph tags on every page

## Tech stack

Next.js, React, TypeScript, TanStack Query, Zustand, Axios, Yup, CSS Modules

## Getting started

Requires Node.js 20.9 or later.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root:

   ```env
   NEXT_PUBLIC_NOTEHUB_TOKEN=your_notehub_api_token
   ```

3. Start the development server and open [http://localhost:3000](http://localhost:3000):

   ```bash
   npm run dev
   ```

### Environment variables

| Variable                    | Required | Description                                                                            |
| --------------------------- | -------- | -------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_NOTEHUB_TOKEN` | Yes      | Token for the NoteHub API                                                              |
| `NEXT_PUBLIC_SITE_URL`      | No       | Public site URL used in SEO links. On Vercel, the production domain is used by default |

## Scripts

| Command          | Description                   |
| ---------------- | ----------------------------- |
| `npm run dev`    | Start the development server  |
| `npm run build`  | Create a production build     |
| `npm run start`  | Run the production build      |
| `npm run lint`   | Check the code with ESLint    |
| `npm run format` | Format the code with Prettier |

## Routes

| Route                  | Page                        |
| ---------------------- | --------------------------- |
| `/`                    | Home                        |
| `/notes/filter/all`    | All notes                   |
| `/notes/filter/[tag]`  | Notes with the selected tag |
| `/notes/[id]`          | Note details                |
| `/notes/action/create` | New note form               |
