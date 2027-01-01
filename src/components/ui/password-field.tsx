"use client";

import { useState, type ComponentProps } from "react";
import { EyeIcon, EyeOffIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { CONTROL_CLASS, Field, type FieldProps } from "@/components/ui/field";

type PasswordFieldProps = FieldProps & Omit<ComponentProps<"input">, "type">;

export function PasswordField({ id, label, hint, error, className, ...props }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <Field id={id} label={label} hint={hint} error={error} className={className}>
      {(control) => (
        <div className="relative">
          <input
            {...props}
            {...control}
            type={visible ? "text" : "password"}
            className={`${CONTROL_CLASS} pr-11 lg:pr-9`}
          />
          <Button
            variant="ghost"
            iconOnly
            aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            disabled={props.disabled}
            onClick={() => setVisible((current) => !current)}
            className="absolute inset-y-0 right-0"
          >
            {visible ? <EyeOffIcon /> : <EyeIcon />}
          </Button>
        </div>
      )}
    </Field>
  );
}
