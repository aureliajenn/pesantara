"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { CloseIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  // Shown in the top bar, such as a status.
  aside?: ReactNode;
  footer?: ReactNode;
  size?: "md" | "lg";
  // Such as a minimum height, so lists that open have room below their field.
  bodyClassName?: string;
  children: ReactNode;
};

const SIZES = { md: "md:max-w-150", lg: "md:max-w-220" };

export function Modal({
  open,
  onClose,
  title,
  description,
  aside,
  footer,
  size = "md",
  bodyClassName = "",
  children,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Closing before the dialog leaves the page returns focus to the button that opened it.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => {
        if (open && event.target === event.currentTarget && !event.currentTarget.open) onClose();
      }}
      onMouseDown={(event) => {
        // A double click can land outside when the dialog shrinks after the first click.
        if (event.target === event.currentTarget && event.detail === 1) onClose();
      }}
      className={`mx-0 mt-auto mb-0 max-h-[calc(100dvh-2rem)] w-full max-w-none overflow-hidden rounded-t-3xl bg-surface text-foreground shadow-popup backdrop:bg-foreground/35 md:m-auto md:w-[calc(100%-3rem)] md:rounded-3xl ${SIZES[size]}`}
    >
      {open && (
        <div className="flex max-h-[inherit] flex-col">
          <header className="flex items-center gap-3 border-b border-border py-3 pr-3 pl-4 md:pl-6">
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="text-heading font-semibold">
                {title}
              </h2>
              {description && <p className="text-small text-muted">{description}</p>}
            </div>
            {aside}
            <Button iconOnly aria-label="Tutup" onClick={onClose}>
              <CloseIcon />
            </Button>
          </header>
          <div className={`flex-1 overflow-y-auto p-4 md:p-6 ${bodyClassName || "min-h-0"}`}>
            {children}
          </div>
          {footer && (
            <footer className="flex flex-wrap justify-end gap-2 border-t border-border px-4 py-3 max-md:*:flex-auto md:px-6">
              {footer}
            </footer>
          )}
        </div>
      )}
    </dialog>
  );
}
