"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { FilterIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { FilterTabs } from "@/components/ui/filter-tabs";

type FilterGroup = {
  label: string;
  // The first option shows everything, so choosing it turns the filter off.
  options: readonly { value: string; label: string }[];
  value: string;
  onValueChange: (value: string) => void;
};

type FilterMenuProps = {
  label: string;
  groups: readonly FilterGroup[];
  // The search field to the left of the button.
  children: ReactNode;
};

// A round button beside a search field that opens a popup with groups of filters.
export function FilterMenu({ label, groups, children }: FilterMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popupId = useId();
  const active = groups.filter(({ options, value }) => value !== options[0].value);

  function close() {
    setOpen(false);
    buttonRef.current?.focus();
  }

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative flex items-center gap-2">
      <div className="min-w-0 flex-1">{children}</div>
      <button
        ref={buttonRef}
        type="button"
        title={label}
        aria-label={active.length ? `${label}, ${active.length} aktif` : label}
        aria-expanded={open}
        aria-controls={open ? popupId : undefined}
        onClick={() => setOpen((current) => !current)}
        className={`relative grid size-11 shrink-0 cursor-pointer place-items-center rounded-full shadow-control transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:size-9 ${open || active.length ? "bg-primary-soft text-link-strong" : "bg-surface hover:bg-background"}`}
      >
        <FilterIcon className="size-4.5" />
        {active.length > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 min-w-4.5 rounded-full bg-primary px-1 text-center text-caption leading-4.5 font-semibold text-on-primary"
          >
            {active.length}
          </span>
        )}
      </button>
      {open && (
        <div
          id={popupId}
          role="group"
          aria-label={label}
          className="absolute inset-x-0 top-full z-20 mt-2 grid gap-4 rounded-panel bg-surface p-4 shadow-popup"
        >
          {groups.map((group) => (
            <div key={group.label} className="grid gap-2">
              <p className="text-small font-semibold">{group.label}</p>
              <FilterTabs
                variant="chips"
                label={group.label}
                options={group.options}
                value={group.value}
                onValueChange={group.onValueChange}
                className="flex-wrap"
              />
            </div>
          ))}
          <div className="flex justify-end gap-2 border-t border-border pt-3">
            <Button
              variant="ghost"
              disabled={!active.length}
              onClick={() => {
                groups.forEach(({ options, onValueChange }) => onValueChange(options[0].value));
                close();
              }}
            >
              Hapus filter
            </Button>
            <Button onClick={close}>Tutup</Button>
          </div>
        </div>
      )}
    </div>
  );
}
