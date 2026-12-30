"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Paquete } from "@/lib/catalogo/paquete";
import type { Carrito, LineaCarrito } from "@/lib/carrito/carrito";
import { actualizarCantidadEnCarrito, lineasDelCarrito, quitarDelCarrito, totalCarrito } from "@/lib/carrito/carrito";
import { leerCarrito, guardarCarrito } from "@/lib/carrito/almacen";
import { CLARO, ACENTO, ACENTO_TEXTO, PELIGRO_CLARO } from "@/lib/marca/paleta";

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

const botonCantidad =
  "grid h-9 w-9 place-items-center rounded-full border text-lg font-semibold transition hover:opacity-80";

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
    return <p style={{ color: CLARO.textoSuave }}>Cargando carrito…</p>;
  }

  if (estado.tipo === "vacio") {
    return (
      <div className="rounded-xl p-8 text-center" style={{ background: CLARO.superficie, border: `1px solid ${CLARO.borde}` }}>
        <p style={{ color: CLARO.textoSuave }}>Tu carrito está vacío.</p>
        <Link href="/catalogo" className="mt-4 inline-flex font-semibold" style={{ color: ACENTO }}>
          Ver el catálogo →
        </Link>
      </div>
    );
  }

  if (estado.tipo === "error") {
    return (
      <div className="rounded-xl p-8 text-center" style={{ background: CLARO.superficie, border: `1px solid ${CLARO.borde}` }}>
        <p style={{ color: PELIGRO_CLARO }}>{estado.mensaje}</p>
        <Link href="/catalogo" className="mt-4 inline-flex font-semibold" style={{ color: ACENTO }}>
          Volver al catálogo →
        </Link>
      </div>
    );
  }

  const { carrito, lineas } = estado;
  const total = totalCarrito(lineas);
  const parametrosPedido = new URLSearchParams({ items: JSON.stringify(carrito.items) });

  return (
    <div className="space-y-4">
      <ul className="space-y-3">
        {lineas.map((linea) => (
          <li key={linea.paquete.id}>
            <div
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl p-5"
              style={{ background: CLARO.superficie, border: `1px solid ${CLARO.borde}` }}
            >
              <div>
                <p className="font-medium">{linea.paquete.nombre}</p>
                <p className="mt-1 text-sm" style={{ color: CLARO.textoSuave }}>
                  {linea.subtotal !== null ? `$${linea.subtotal.toLocaleString("en-US")} USD/mes` : "Cotización según alcance"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={`Quitar una unidad de ${linea.paquete.nombre}`}
                  onClick={() => aplicar(actualizarCantidadEnCarrito(carrito, linea.paquete.id, linea.cantidad - 1))}
                  className={botonCantidad}
                  style={{ borderColor: CLARO.borde, color: CLARO.texto }}
                >
                  −
                </button>
                <span aria-label="Cantidad" className="w-6 text-center font-medium">
                  {linea.cantidad}
                </span>
                <button
                  type="button"
                  aria-label={`Agregar una unidad de ${linea.paquete.nombre}`}
                  onClick={() => aplicar(actualizarCantidadEnCarrito(carrito, linea.paquete.id, linea.cantidad + 1))}
                  className={botonCantidad}
                  style={{ borderColor: CLARO.borde, color: CLARO.texto }}
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => aplicar(quitarDelCarrito(carrito, linea.paquete.id))}
                  className="ml-2 rounded-md px-3 py-2 text-sm font-semibold transition hover:opacity-80"
                  style={{ background: "rgba(185,28,28,0.1)", color: PELIGRO_CLARO }}
                >
                  Quitar
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div
        className="flex items-center justify-between rounded-xl p-5"
        style={{ background: "rgba(0,85,255,0.08)", border: `1px solid ${CLARO.borde}` }}
      >
        <span className="font-medium">Total orientativo</span>
        <span className="text-lg font-semibold" style={{ color: ACENTO }}>
          ${total.toLocaleString("en-US")} USD/mes
        </span>
      </div>
      <Link
        href={`/pedido/confirmar?${parametrosPedido.toString()}`}
        className="flex w-full items-center justify-center rounded-md py-3 text-[16px] font-semibold transition hover:opacity-90"
        style={{ background: ACENTO, color: ACENTO_TEXTO }}
      >
        Confirmar pedido
      </Link>
    </div>
  );
}
