"use client";

import { useRef, type ComponentProps } from "react";
import { CloseIcon, SearchIcon } from "@/components/icons";

type SearchFieldProps = Omit<ComponentProps<"input">, "type" | "value" | "onChange"> & {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
};

export function SearchField({
  label,
  value,
  onValueChange,
  placeholder = label,
  className = "",
  ...props
}: SearchFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className={`relative ${className}`}>
      <SearchIcon className="pointer-events-none absolute inset-y-0 left-4 my-auto size-4.25 text-muted" />
      <input
        {...props}
        ref={inputRef}
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        className="block w-full min-h-11 rounded-full bg-surface pr-11 pl-10 text-input text-foreground ring-1 ring-border-strong ring-inset placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary lg:min-h-9 lg:pr-9 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          aria-label="Hapus pencarian"
          onClick={() => {
            onValueChange("");
            inputRef.current?.focus();
          }}
          className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center rounded-full text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary lg:w-9"
        >
          <CloseIcon className="size-4" />
        </button>
      )}
    </div>
  );
}
