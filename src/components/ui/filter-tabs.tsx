type FilterOption<Value extends string> = {
  value: Value;
  label: string;
  count?: number;
};

type FilterTabsProps<Value extends string> = {
  label: string;
  options: readonly FilterOption<Value>[];
  value: Value;
  onValueChange: (value: Value) => void;
  className?: string;
};

export function FilterTabs<Value extends string>({
  label,
  options,
  value,
  onValueChange,
  className = "",
}: FilterTabsProps<Value>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`flex w-fit max-w-full gap-0.5 overflow-x-auto rounded-full bg-neutral-soft p-1 [scrollbar-width:none] ${className}`}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onValueChange(option.value)}
          className="min-h-10 shrink-0 cursor-pointer rounded-full px-4 text-body font-medium whitespace-nowrap text-foreground-soft transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary aria-pressed:bg-surface aria-pressed:font-semibold aria-pressed:text-foreground aria-pressed:shadow-sm lg:min-h-7 lg:px-3"
        >
          {option.label}
          {option.count !== undefined && <span className="ml-1 text-muted">{option.count}</span>}
        </button>
      ))}
    </div>
  );
}
