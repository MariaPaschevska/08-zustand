import NoteForm from "@/components/NoteForm/NoteForm";
import { createPageMetadata } from "@/lib/metadata";
import css from "./CreateNote.module.css";

export const metadata = createPageMetadata({
  title: "Create note",
  description:
    "Create a new note in NoteHub: add a title, write the content and choose a tag.",
  path: "/notes/action/create",
});

const CreateNote = () => {
  return (
    <main className={css.main}>
      <div className={css.container}>
        <h1 className={css.title}>Create note</h1>
        <NoteForm />
      </div>
    </main>
  );
};

export default CreateNote;
