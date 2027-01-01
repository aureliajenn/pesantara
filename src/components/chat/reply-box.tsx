"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { SendIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";

export function ReplyBox({ onSend }: { onSend: (text: string) => void }) {
  const [text, setText] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    onSend(text.trim());
    setText("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) submit(event);
  }

  return (
    <form
      onSubmit={submit}
      className="flex shrink-0 items-end gap-2 border-t border-border bg-surface px-3 py-2 lg:px-6 lg:py-3"
    >
      <textarea
        rows={1}
        maxLength={4000}
        aria-label="Tulis balasan"
        placeholder="Tulis balasan"
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={handleKeyDown}
        className="field-sizing-content max-h-33 min-h-11 min-w-0 flex-1 resize-none rounded-[1.375rem] bg-background px-4 py-2.5 text-input ring-1 ring-border-strong ring-inset placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary lg:min-h-9 lg:rounded-[1.125rem] lg:py-2"
      />
      <Button type="submit" variant="primary" iconOnly aria-label="Kirim" disabled={!text.trim()}>
        <SendIcon />
      </Button>
    </form>
  );
}
