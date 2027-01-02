import type { ComponentProps } from "react";
import { CONTROL_CLASS, Field, type FieldProps } from "@/components/ui/field";

type TextFieldProps = FieldProps & ComponentProps<"input">;

export function TextField({ id, label, hint, error, className, ...props }: TextFieldProps) {
  return (
    <Field id={id} label={label} hint={hint} error={error} className={className}>
      {(control) => <input type="text" {...props} {...control} className={CONTROL_CLASS} />}
    </Field>
  );
}
