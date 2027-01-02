import type { ComponentType } from "react";

type FilterOption<Value extends string> = {
  value: Value;
  label: string;
  count?: number;
  Icon?: ComponentType<{ className?: string }>;
};

type FilterTabsProps<Value extends string> = {
  label: string;
  options: readonly FilterOption<Value>[];
  value: Value;
  onValueChange: (value: Value) => void;
  variant?: keyof typeof VARIANTS;
  className?: string;
};

// "segment" switches between views, "chips" filters a list, and "menu" opens a part of a page.
const VARIANTS = {
  segment: {
    group: "w-fit gap-0.5 rounded-full bg-segment p-0.5",
    button:
      "min-h-10 justify-center text-muted hover:text-foreground aria-pressed:bg-surface aria-pressed:font-semibold aria-pressed:text-foreground aria-pressed:shadow-[0_1px_6px_rgb(60_110_180/0.18)] lg:min-h-7",
  },
  chips: {
    group: "gap-2 p-0.5",
    button:
      "min-h-11 bg-surface text-foreground-soft shadow-control hover:bg-background aria-pressed:bg-primary aria-pressed:text-on-primary aria-pressed:shadow-none lg:min-h-8",
  },
  menu: {
    group: "w-fit gap-1 rounded-full bg-surface p-1 shadow-panel",
    button:
      "min-h-11 gap-2 text-foreground-soft hover:bg-background aria-pressed:bg-menu-active aria-pressed:font-semibold aria-pressed:text-on-menu-active lg:min-h-9",
  },
};

export function FilterTabs<Value extends string>({
  label,
  options,
  value,
  onValueChange,
  variant = "segment",
  className = "",
}: FilterTabsProps<Value>) {
  const { group, button } = VARIANTS[variant];

  return (
    <div
      role="group"
      aria-label={label}
      className={`flex max-w-full overflow-x-auto [scrollbar-width:none] ${group} ${className}`}
    >
      {options.map(({ value: optionValue, label: text, count, Icon }) => (
        <button
          key={optionValue}
          type="button"
          aria-pressed={optionValue === value}
          onClick={() => onValueChange(optionValue)}
          className={`flex shrink-0 cursor-pointer items-center rounded-full px-4 text-body font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${button}`}
        >
          {Icon && <Icon className="size-4.5 max-md:hidden" />}
          {text}
          {count !== undefined && ` (${count})`}
        </button>
      ))}
    </div>
  );
}
