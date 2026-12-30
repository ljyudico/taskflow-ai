import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/** Etiqueta pequeña del design system, para vertical/escalón u otros estados cortos. */
export function Insignia({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-borde bg-fondo px-2.5 py-0.5 text-xs font-medium text-texto-suave",
        className,
      )}
      {...props}
    />
  );
}
