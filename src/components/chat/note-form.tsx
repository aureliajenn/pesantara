"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";

type NoteFormProps = {
  label: string;
  placeholder: string;
  quickNotes?: readonly string[];
  submitLabel: string;
  submitVariant: "primary" | "danger";
  pending: boolean;
  onSubmit: (note: string) => void;
  onCancel: () => void;
};

export function NoteForm({
  label,
  placeholder,
  quickNotes = [],
  submitLabel,
  submitVariant,
  pending,
  onSubmit,
  onCancel,
}: NoteFormProps) {
  const [note, setNote] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (note.trim() && !pending) onSubmit(note.trim());
  }

  return (
    <form onSubmit={submit} className="grid gap-3">
      <TextField
        ref={inputRef}
        label={label}
        placeholder={placeholder}
        maxLength={200}
        autoFocus
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      {quickNotes.length > 0 && (
        <div role="group" aria-label="Isi cepat" className="flex flex-wrap gap-2">
          {quickNotes.map((text) => (
            <Button
              key={text}
              onClick={() => {
                setNote(text);
                inputRef.current?.focus();
              }}
            >
              {text}
            </Button>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <Button className="flex-1" disabled={pending} onClick={onCancel}>
          Batal
        </Button>
        <Button
          type="submit"
          variant={submitVariant}
          className="flex-1"
          loading={pending}
          disabled={!note.trim()}
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
