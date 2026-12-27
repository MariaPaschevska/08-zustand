"use client";

import { useActionState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as Yup from "yup";
import { createNote } from "@/lib/api";
import { useNoteStore } from "@/lib/store/noteStore";
import { NOTE_TAGS } from "@/types/note";
import css from "./NoteForm.module.css";

const NOTES_PATH = "/notes/filter/all";

type NoteFormErrors = Partial<
  Record<"title" | "content" | "tag" | "form", string>
>;

const validationSchema = Yup.object({
  title: Yup.string()
    .required("Title is required")
    .min(3, "Title must be at least 3 characters")
    .max(50, "Title must be at most 50 characters"),
  content: Yup.string()
    .max(500, "Content must be at most 500 characters")
    .default(""),
  tag: Yup.string().oneOf(NOTE_TAGS, "Invalid tag").required("Tag is required"),
});

const getErrors = (error: unknown): NoteFormErrors => {
  if (!(error instanceof Yup.ValidationError)) {
    return { form: "Could not create the note. Please try again." };
  }

  const errors: NoteFormErrors = {};
  for (const { path, message } of error.inner) {
    const field = path as keyof NoteFormErrors;
    errors[field] ??= message;
  }
  return errors;
};

export default function NoteForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { draft, setDraft, clearDraft } = useNoteStore();

  const { mutateAsync } = useMutation({
    mutationFn: createNote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });

  const goBack = () => {
    // There is no previous route when the page was opened in a new tab.
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push(NOTES_PATH);
    }
  };

  const submitNote = async (
    _prevErrors: NoteFormErrors,
    formData: FormData,
  ): Promise<NoteFormErrors> => {
    try {
      const newNote = await validationSchema.validate(
        Object.fromEntries(formData),
        { abortEarly: false },
      );
      await mutateAsync(newNote);
    } catch (error) {
      return getErrors(error);
    }

    clearDraft();
    goBack();
    return {};
  };

  const [errors, formAction, isPending] = useActionState(submitNote, {});

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setDraft({ ...draft, [event.target.name]: event.target.value });
  };

  // React resets the form after an action. The fields are controlled by the
  // draft, so the reset would only make the select differ from it.
  const handleReset = (event: FormEvent<HTMLFormElement>) =>
    event.preventDefault();

  return (
    <form className={css.form} onReset={handleReset}>
      <div className={css.formGroup}>
        <label htmlFor="title">Title</label>
        <input
          id="title"
          type="text"
          name="title"
          className={css.input}
          value={draft.title}
          onChange={handleChange}
        />
        {errors.title && <span className={css.error}>{errors.title}</span>}
      </div>

      <div className={css.formGroup}>
        <label htmlFor="content">Content</label>
        <textarea
          id="content"
          name="content"
          rows={8}
          className={css.textarea}
          value={draft.content}
          onChange={handleChange}
        />
        {errors.content && <span className={css.error}>{errors.content}</span>}
      </div>

      <div className={css.formGroup}>
        <label htmlFor="tag">Tag</label>
        <select
          id="tag"
          name="tag"
          className={css.select}
          value={draft.tag}
          onChange={handleChange}
        >
          {NOTE_TAGS.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
        {errors.tag && <span className={css.error}>{errors.tag}</span>}
      </div>

      {errors.form && <span className={css.error}>{errors.form}</span>}

      <div className={css.actions}>
        <button type="button" className={css.cancelButton} onClick={goBack}>
          Cancel
        </button>
        <button
          type="submit"
          className={css.submitButton}
          formAction={formAction}
          disabled={isPending}
        >
          Create note
        </button>
      </div>
    </form>
  );
}
