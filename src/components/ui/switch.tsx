import { useId, type ComponentProps } from "react";

type SwitchProps = Omit<ComponentProps<"input">, "type" | "role"> & {
  label: string;
  hint?: string;
};

export function Switch({ label, hint, className = "", ...props }: SwitchProps) {
  const hintId = useId();

  return (
    <label
      className={`flex min-h-11 cursor-pointer items-center justify-between gap-4 has-disabled:cursor-not-allowed has-disabled:opacity-40 lg:min-h-9 ${className}`}
    >
      <span>
        {label}
        {hint && (
          <span id={hintId} className="block text-small text-muted">
            {hint}
          </span>
        )}
      </span>
      <span className="relative shrink-0">
        <input
          {...props}
          type="checkbox"
          role="switch"
          aria-label={label}
          aria-describedby={hint ? hintId : undefined}
          className="peer block h-7.75 w-12.75 cursor-[inherit] appearance-none rounded-full bg-border-input transition-colors checked:bg-success focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:h-6.5 lg:w-10.5"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0.5 left-0.5 size-6.75 rounded-full bg-surface shadow-sm transition-transform peer-checked:translate-x-5 lg:size-5.5 lg:peer-checked:translate-x-4"
        />
      </span>
    </label>
  );
}
