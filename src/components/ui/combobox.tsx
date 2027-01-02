"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDownIcon } from "@/components/icons";
import { controlClass, Field, type FieldProps } from "@/components/ui/field";

export type ComboboxOption = {
  value: string;
  label: string;
  detail?: string;
};

// "value" is null while the text does not match any option.
export type ComboboxValue = {
  text: string;
  value: string | null;
};

type ComboboxProps = FieldProps & {
  options: readonly ComboboxOption[];
  value: ComboboxValue;
  onValueChange: (value: ComboboxValue) => void;
  newLabel?: string;
  emptyText?: string;
  placeholder?: string;
  disabled?: boolean;
  autoFocus?: boolean;
};

type ListItem = ComboboxOption & { kind: "option" | "new" };

const LIST_GAP = 6;
const LIST_MAX_HEIGHT = 224;

function placeList(list: HTMLElement, input: HTMLElement) {
  const box = input.getBoundingClientRect();
  const viewport = window.visualViewport;
  const viewportTop = viewport?.offsetTop ?? 0;
  const viewportBottom = viewportTop + (viewport?.height ?? window.innerHeight);
  const above = box.top - viewportTop - LIST_GAP * 2;
  const below = viewportBottom - box.bottom - LIST_GAP * 2;
  const needed = Math.min(list.scrollHeight, LIST_MAX_HEIGHT);
  const openUp = below < needed && above > below;

  list.style.left = `${box.left}px`;
  list.style.width = `${box.width}px`;
  list.style.top = openUp ? "auto" : `${box.bottom + LIST_GAP}px`;
  list.style.bottom = openUp ? `${window.innerHeight - box.top + LIST_GAP}px` : "auto";
  list.style.maxHeight = `${Math.min(LIST_MAX_HEIGHT, openUp ? above : below)}px`;
}

function normalize(text: string) {
  return text.trim().toLowerCase().replace(/\s+/g, " ");
}

export function Combobox({
  label,
  hint,
  error,
  className,
  size,
  options,
  value,
  onValueChange,
  newLabel,
  emptyText = "Tidak ditemukan",
  placeholder,
  disabled,
  autoFocus,
}: ComboboxProps) {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const query = normalize(value.text);
  const hasMatch = value.value !== null;
  const matches = hasMatch
    ? options
    : options.filter((option) =>
        query.split(" ").every((word) => normalize(option.label).includes(word)),
      );
  const items: ListItem[] = matches.map((option) => ({ ...option, kind: "option" }));
  if (newLabel && query && !hasMatch) {
    items.push({ kind: "new", value: "", label: `Pakai “${value.text.trim()}”`, detail: newLabel });
  }

  // The popover keeps the list from being clipped by a scrolling modal.
  useLayoutEffect(() => {
    const list = listRef.current;
    const input = inputRef.current;
    if (!open || !list || !input) return;
    const place = () => placeList(list, input);
    if (!list.matches(":popover-open")) list.showPopover();
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    window.visualViewport?.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
      window.visualViewport?.removeEventListener("resize", place);
    };
  }, [open, items.length]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    listRef.current?.children[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  function openList() {
    if (open || disabled) return;
    setActiveIndex(hasMatch ? options.findIndex((option) => option.value === value.value) : -1);
    setOpen(true);
  }

  function changeText(text: string) {
    const match = options.find((option) => normalize(option.label) === normalize(text));
    onValueChange({ text, value: match?.value ?? null });
    setActiveIndex(-1);
    setOpen(true);
  }

  function select(item: ListItem) {
    onValueChange(
      item.kind === "new"
        ? { text: value.text.trim(), value: null }
        : { text: item.label, value: item.value },
    );
    setOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!items.length || (!open && hasMatch)) return openList();
      const step = event.key === "ArrowDown" ? 1 : -1;
      const start = step === 1 ? -1 : items.length;
      const from = open && activeIndex >= 0 ? activeIndex : start;
      setActiveIndex((from + step + items.length) % items.length);
      setOpen(true);
    } else if (event.key === "Enter" && open && items[activeIndex]) {
      event.preventDefault();
      select(items[activeIndex]);
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
    }
  }

  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(control) => (
        <div className="relative">
          <input
            {...control}
            ref={inputRef}
            type="text"
            role="combobox"
            autoComplete="off"
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-activedescendant={
              open && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
            }
            placeholder={placeholder}
            disabled={disabled}
            autoFocus={autoFocus}
            value={value.text}
            onChange={(event) => changeText(event.target.value)}
            onClick={openList}
            onKeyDown={handleKeyDown}
            onBlur={() => setOpen(false)}
            className={`${controlClass(size)} truncate pr-10 lg:pr-9`}
          />
          <ChevronDownIcon className="pointer-events-none absolute inset-y-0 right-3 my-auto size-4 text-muted" />
          {open && (
            <ul
              ref={listRef}
              id={listId}
              popover="manual"
              role="listbox"
              aria-label={label}
              onMouseDown={(event) => event.preventDefault()}
              className="fixed inset-auto overflow-y-auto overscroll-contain rounded-2xl bg-surface p-2 text-body text-foreground shadow-popup"
            >
              {items.map((item, index) => (
                <li
                  key={`${item.kind}-${item.value}`}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={item.kind === "option" && item.value === value.value}
                  data-active={index === activeIndex || undefined}
                  onClick={() => select(item)}
                  className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-1 hover:bg-primary-soft aria-selected:font-semibold data-active:bg-primary-soft lg:min-h-9"
                >
                  <span>{item.label}</span>
                  {item.detail && (
                    <span className="shrink-0 text-small font-normal text-muted">
                      {item.detail}
                    </span>
                  )}
                </li>
              ))}
              {!items.length && (
                <li
                  role="option"
                  aria-selected={false}
                  aria-disabled="true"
                  className="flex min-h-11 items-center px-3 text-muted lg:min-h-9"
                >
                  {emptyText}
                </li>
              )}
            </ul>
          )}
        </div>
      )}
    </Field>
  );
}
