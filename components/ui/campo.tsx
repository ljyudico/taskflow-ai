import type { InputHTMLAttributes, Ref } from "react";
import { cn } from "@/lib/utils";

export interface CampoProps extends InputHTMLAttributes<HTMLInputElement> {
  etiqueta: string;
  error?: string;
  ref?: Ref<HTMLInputElement>;
}

/** Input con label y mensaje de error del design system. Reúsalo antes de crear otro. */
export function Campo({ etiqueta, error, id, className, ref, ...props }: CampoProps) {
  const campoId = id ?? props.name;
  return (
    <div className="grid gap-1">
      <label htmlFor={campoId} className="text-sm font-medium">
        {etiqueta}
      </label>
      <input
        ref={ref}
        id={campoId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${campoId}-error` : undefined}
        className={cn(
          "rounded-tarjeta border border-borde bg-superficie px-3 py-2 text-texto",
          error && "border-peligro",
          className,
        )}
        {...props}
      />
      {error && (
        <p id={`${campoId}-error`} className="text-sm text-peligro">
          {error}
        </p>
      )}
    </div>
  );
}
