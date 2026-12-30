"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Paquete } from "@/lib/catalogo/paquete";
import { agregarAlCarrito } from "@/lib/carrito/carrito";
import { leerCarrito, guardarCarrito } from "@/lib/carrito/almacen";
import { Boton } from "@/components/ui/boton";

/** Agrega un paquete al carrito en localStorage (H-02) y lleva al carrito.
 * `className` permite ajustar el contraste del botón cuando la tarjeta que lo envuelve
 * ya usa el color de acento como fondo (ver app/catalogo/page.tsx). */
export function AgregarAlCarrito({ paquete, className }: { paquete: Paquete; className?: string }) {
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);

  function manejarClic() {
    setEnviando(true);
    const actualizado = agregarAlCarrito(leerCarrito(), paquete);
    guardarCarrito(actualizado);
    router.push("/carrito");
  }

  return (
    <Boton className={className} onClick={manejarClic} disabled={enviando || !paquete.disponible} aria-disabled={!paquete.disponible}>
      Agregar al carrito
    </Boton>
  );
}
