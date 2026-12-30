import type { Metadata } from "next";
import { obtenerCatalogoActual } from "@/lib/catalogo/fuente";
import { CarritoCliente } from "@/components/carrito/carrito-cliente";
import { EncabezadoSitio } from "@/components/layout/encabezado-sitio";
import { OSCURO, CLARO } from "@/lib/marca/paleta";

export const metadata: Metadata = { title: "Carrito" };

export default async function Carrito() {
  const catalogo = await obtenerCatalogoActual();
  return (
    <main style={{ background: CLARO.fondo, color: CLARO.texto }} className="min-h-dvh">
      <div style={{ background: OSCURO.fondo, color: OSCURO.texto }}>
        <EncabezadoSitio />
        <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
          <h1 className="text-4xl font-medium tracking-tight sm:text-5xl">Carrito</h1>
          <p className="mt-3 max-w-xl text-[17px] leading-relaxed" style={{ color: OSCURO.textoSuave }}>
            Revisá los escalones que elegiste antes de confirmar el pedido.
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
        <CarritoCliente catalogo={catalogo} />
      </div>
    </main>
  );
}
