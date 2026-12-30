import type { Metadata } from "next";
import { obtenerCatalogoActual } from "@/lib/catalogo/fuente";
import { CarritoCliente } from "@/components/carrito/carrito-cliente";

export const metadata: Metadata = { title: "Carrito" };

export default async function Carrito() {
  const catalogo = await obtenerCatalogoActual();
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold">Carrito</h1>
      <CarritoCliente catalogo={catalogo} />
    </main>
  );
}
