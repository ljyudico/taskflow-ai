"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Paquete } from "@/lib/catalogo/paquete";
import type { Carrito, LineaCarrito } from "@/lib/carrito/carrito";
import { actualizarCantidadEnCarrito, lineasDelCarrito, quitarDelCarrito, totalCarrito } from "@/lib/carrito/carrito";
import { leerCarrito, guardarCarrito } from "@/lib/carrito/almacen";
import { Tarjeta } from "@/components/ui/tarjeta";
import { Boton } from "@/components/ui/boton";

type Estado =
  | { tipo: "cargando" }
  | { tipo: "vacio" }
  | { tipo: "error"; mensaje: string }
  | { tipo: "datos"; carrito: Carrito; lineas: LineaCarrito[] };

function calcularEstado(carrito: Carrito, catalogo: Paquete[]): Estado {
  if (carrito.items.length === 0) {
    return { tipo: "vacio" };
  }
  try {
    const lineas = lineasDelCarrito(carrito, catalogo);
    return { tipo: "datos", carrito, lineas };
  } catch (error) {
    return { tipo: "error", mensaje: error instanceof Error ? error.message : "El carrito ya no es válido" };
  }
}

export function CarritoCliente({ catalogo }: { catalogo: Paquete[] }) {
  const [estado, setEstado] = useState<Estado>({ tipo: "cargando" });

  useEffect(() => {
    // localStorage no existe en el servidor: hay que esperar al montaje para leerlo sin
    // romper la hidratación (por eso el estado inicial es "cargando", no el carrito real).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEstado(calcularEstado(leerCarrito(), catalogo));
  }, [catalogo]);

  function aplicar(siguiente: Carrito) {
    guardarCarrito(siguiente);
    setEstado(calcularEstado(siguiente, catalogo));
  }

  if (estado.tipo === "cargando") {
    return <p className="mt-10 text-texto-suave">Cargando carrito…</p>;
  }

  if (estado.tipo === "vacio") {
    return (
      <div className="mt-10">
        <p className="text-texto-suave">Tu carrito está vacío.</p>
        <Link href="/catalogo" className="mt-4 inline-block text-acento underline">
          Ver el catálogo
        </Link>
      </div>
    );
  }

  if (estado.tipo === "error") {
    return (
      <div className="mt-10">
        <p className="text-peligro">{estado.mensaje}</p>
        <Link href="/catalogo" className="mt-4 inline-block text-acento underline">
          Volver al catálogo
        </Link>
      </div>
    );
  }

  const { carrito, lineas } = estado;
  const total = totalCarrito(lineas);
  const parametrosPedido = new URLSearchParams({ items: JSON.stringify(carrito.items) });

  return (
    <div className="mt-10 space-y-4">
      <ul className="space-y-3">
        {lineas.map((linea) => (
          <li key={linea.paquete.id}>
            <Tarjeta className="flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold">{linea.paquete.nombre}</p>
                <p className="text-sm text-texto-suave">
                  {linea.subtotal !== null ? `$${linea.subtotal.toLocaleString("en-US")} USD/mes` : "Cotización según alcance"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Boton
                  variante="secundario"
                  aria-label={`Quitar una unidad de ${linea.paquete.nombre}`}
                  onClick={() => aplicar(actualizarCantidadEnCarrito(carrito, linea.paquete.id, linea.cantidad - 1))}
                >
                  −
                </Boton>
                <span aria-label="Cantidad">{linea.cantidad}</span>
                <Boton
                  variante="secundario"
                  aria-label={`Agregar una unidad de ${linea.paquete.nombre}`}
                  onClick={() => aplicar(actualizarCantidadEnCarrito(carrito, linea.paquete.id, linea.cantidad + 1))}
                >
                  +
                </Boton>
                <Boton variante="peligro" onClick={() => aplicar(quitarDelCarrito(carrito, linea.paquete.id))}>
                  Quitar
                </Boton>
              </div>
            </Tarjeta>
          </li>
        ))}
      </ul>
      <Tarjeta className="flex items-center justify-between">
        <span className="font-semibold">Total orientativo</span>
        <span className="text-lg font-bold">${total.toLocaleString("en-US")} USD/mes</span>
      </Tarjeta>
      <Link href={`/pedido/confirmar?${parametrosPedido.toString()}`}>
        <Boton className="w-full">Confirmar pedido</Boton>
      </Link>
    </div>
  );
}
