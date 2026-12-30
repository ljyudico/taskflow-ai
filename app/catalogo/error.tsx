"use client";

import { Boton } from "@/components/ui/boton";

export default function ErrorCatalogo({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">No se pudo cargar el catálogo</h1>
      <p className="mt-2 text-texto-suave">Intenta de nuevo en unos segundos.</p>
      <Boton className="mt-6" onClick={reset}>
        Reintentar
      </Boton>
    </main>
  );
}
