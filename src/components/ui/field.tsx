import { useId, type ReactNode } from "react";

export type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  // "lg" keeps the phone size on laptops, like the same size of Button.
  size?: "md" | "lg";
};

type ControlProps = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
};

const CONTROL_CLASS =
  "block w-full min-h-11 rounded-xl border border-border-input bg-surface px-4 text-input text-foreground placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary disabled:cursor-not-allowed disabled:bg-background disabled:text-muted aria-invalid:border-danger";

const CONTROL_SIZE = {
  md: "lg:min-h-8 lg:rounded-lg lg:px-3",
  lg: "lg:text-emphasis",
};

export function controlClass(size: FieldProps["size"] = "md") {
  return `${CONTROL_CLASS} ${CONTROL_SIZE[size]}`;
}

export function Field({
  id,
  label,
  hint,
  error,
  className = "",
  children,
}: Omit<FieldProps, "size"> & { id?: string; children: (control: ControlProps) => ReactNode }) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const messageId = `${controlId}-message`;
  const message = error ?? hint;

  return (
    <div className={`grid content-start gap-2 ${className}`}>
      <label htmlFor={controlId} className="text-small font-semibold">
        {label}
      </label>
      {children({
        id: controlId,
        "aria-describedby": message ? messageId : undefined,
        "aria-invalid": error ? true : undefined,
      })}
      {message && (
        <p id={messageId} className={`text-small ${error ? "text-danger" : "text-muted"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
