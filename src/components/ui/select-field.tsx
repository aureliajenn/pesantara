import type { ComponentProps } from "react";
import { ChevronDownIcon } from "@/components/icons";
import { controlClass, Field, type FieldProps } from "@/components/ui/field";

type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

type SelectFieldProps = FieldProps &
  Omit<ComponentProps<"select">, "children" | "multiple" | "size"> & {
    options: readonly SelectOption[];
    placeholder?: string;
  };

export function SelectField({
  id,
  label,
  hint,
  error,
  className,
  size,
  options,
  placeholder,
  ...props
}: SelectFieldProps) {
  return (
    <Field id={id} label={label} hint={hint} error={error} className={className}>
      {(control) => (
        <div className="relative">
          <select
            {...props}
            {...control}
            className={`${controlClass(size)} cursor-pointer appearance-none truncate pr-10 lg:pr-9`}
          >
            {placeholder && <option value="">{placeholder}</option>}
            {options.map((option) => (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute inset-y-0 right-3 my-auto size-4 text-muted" />
        </div>
      )}
    </Field>
  );
}
