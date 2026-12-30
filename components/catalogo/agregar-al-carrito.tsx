"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Paquete } from "@/lib/catalogo/paquete";
import { agregarAlCarrito } from "@/lib/carrito/carrito";
import { leerCarrito, guardarCarrito } from "@/lib/carrito/almacen";
import { Boton } from "@/components/ui/boton";

/** Agrega un paquete al carrito en localStorage (H-02) y lleva al carrito. */
export function AgregarAlCarrito({ paquete }: { paquete: Paquete }) {
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);

  function manejarClic() {
    setEnviando(true);
    const actualizado = agregarAlCarrito(leerCarrito(), paquete);
    guardarCarrito(actualizado);
    router.push("/carrito");
  }

  return (
    <Boton onClick={manejarClic} disabled={enviando || !paquete.disponible} aria-disabled={!paquete.disponible}>
      Agregar al carrito
    </Boton>
  );
}
