"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as Yup from "yup";
import { createNote } from "@/lib/api";
import { NOTE_TAGS } from "@/types/note";
import css from "./NoteForm.module.css";

const NOTES_PATH = "/notes/filter/all";

interface NoteFormValues {
  title: string;
  content: string;
  tag: string;
}

interface NoteFormState {
  values: NoteFormValues;
  errors: Partial<Record<keyof NoteFormValues | "form", string>>;
  attempt: number;
}

const initialState: NoteFormState = {
  values: { title: "", content: "", tag: "Todo" },
  errors: {},
  attempt: 0,
};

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

const getErrors = (error: unknown): NoteFormState["errors"] => {
  if (!(error instanceof Yup.ValidationError)) {
    return { form: "Could not create the note. Please try again." };
  }

  const errors: NoteFormState["errors"] = {};
  for (const { path, message } of error.inner) {
    const field = path as keyof NoteFormValues;
    errors[field] ??= message;
  }
  return errors;
};

export default function NoteForm() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { mutateAsync } = useMutation({
    mutationFn: createNote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });

  const submitNote = async (
    prevState: NoteFormState,
    formData: FormData,
  ): Promise<NoteFormState> => {
    const values: NoteFormValues = {
      title: String(formData.get("title") ?? ""),
      content: String(formData.get("content") ?? ""),
      tag: String(formData.get("tag") ?? ""),
    };

    try {
      const newNote = await validationSchema.validate(values, {
        abortEarly: false,
      });
      await mutateAsync(newNote);
    } catch (error) {
      return {
        values,
        errors: getErrors(error),
        attempt: prevState.attempt + 1,
      };
    }

    router.push(NOTES_PATH);
    return initialState;
  };

  // React resets the form after an action, so on failure the entered values
  // are returned in the state and used as the new default values.
  const [{ values, errors, attempt }, formAction, isPending] = useActionState(
    submitNote,
    initialState,
  );

  const handleCancel = () => router.push(NOTES_PATH);

  return (
    <form className={css.form}>
      <div className={css.formGroup}>
        <label htmlFor="title">Title</label>
        <input
          id="title"
          type="text"
          name="title"
          className={css.input}
          defaultValue={values.title}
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
          defaultValue={values.content}
        />
        {errors.content && <span className={css.error}>{errors.content}</span>}
      </div>

      <div className={css.formGroup}>
        <label htmlFor="tag">Tag</label>
        {/* A select applies a new defaultValue only when it is remounted. */}
        <select
          key={attempt}
          id="tag"
          name="tag"
          className={css.select}
          defaultValue={values.tag}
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
        <button
          type="button"
          className={css.cancelButton}
          onClick={handleCancel}
        >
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
