import type { ComponentProps, ReactNode } from "react";
import { controlClass, Field, type FieldProps } from "@/components/ui/field";

type TextFieldProps = FieldProps &
  Omit<ComponentProps<"input">, "size"> & {
    // A small button inside the field, on the right.
    action?: ReactNode;
  };

export function TextField({
  id,
  label,
  hint,
  error,
  className,
  size,
  action,
  ...props
}: TextFieldProps) {
  return (
    <Field id={id} label={label} hint={hint} error={error} className={className}>
      {(control) => (
        <div className="relative">
          <input
            type="text"
            {...props}
            {...control}
            className={`${controlClass(size)} ${action ? "pr-16!" : ""}`}
          />
          {action && (
            <div className="absolute inset-y-0 right-0 flex items-center lg:right-1">{action}</div>
          )}
        </div>
      )}
    </Field>
  );
}
