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

type TextAreaProps = FieldProps & ComponentProps<"textarea">;

export function TextArea({ id, label, hint, error, className, rows = 3, ...props }: TextAreaProps) {
  return (
    <Field id={id} label={label} hint={hint} error={error} className={className}>
      {(control) => (
        <textarea rows={rows} {...props} {...control} className={`${CONTROL_CLASS} py-2`} />
      )}
    </Field>
  );
}
