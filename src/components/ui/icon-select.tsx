import type { ComponentProps, ComponentType } from "react";

type IconSelectProps = Omit<ComponentProps<"select">, "children" | "multiple" | "size"> & {
  label: string;
  Icon: ComponentType<{ className?: string }>;
  options: readonly { value: string; label: string }[];
};

// A round button that opens a list of choices.
export function IconSelect({ label, Icon, options, className = "", ...props }: IconSelectProps) {
  return (
    <span
      title={label}
      className={`relative grid size-11 shrink-0 place-items-center rounded-full bg-surface shadow-control hover:bg-background has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary lg:size-9 ${className}`}
    >
      <Icon className="size-4.5" />
      <select
        {...props}
        aria-label={label}
        className="absolute inset-0 cursor-pointer appearance-none rounded-full text-input opacity-0"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </span>
  );
}
