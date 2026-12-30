"use client";

import { EncabezadoSitio } from "@/components/layout/encabezado-sitio";
import { OSCURO, CLARO, ACENTO } from "@/lib/marca/paleta";

export default function ErrorCatalogo({ reset }: { error: Error; reset: () => void }) {
  return (
    <main style={{ background: CLARO.fondo, color: CLARO.texto }} className="min-h-dvh">
      <div style={{ background: OSCURO.fondo }}>
        <EncabezadoSitio />
      </div>
      <div className="mx-auto max-w-3xl px-5 py-24 text-center sm:px-8">
        <h1 className="text-3xl font-medium tracking-tight">No se pudo cargar el catálogo</h1>
        <p className="mt-3" style={{ color: CLARO.textoSuave }}>
          Intenta de nuevo en unos segundos.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-8 inline-flex items-center justify-center gap-2 rounded-md px-6 py-3 text-sm font-semibold transition hover:opacity-90"
          style={{ background: ACENTO, color: "#ffffff" }}
        >
          Reintentar
        </button>
      </div>
    </main>
  );
}
