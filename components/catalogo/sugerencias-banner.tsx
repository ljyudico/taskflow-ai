"use client";

import { useEffect, useState } from "react";
import type { Paquete, Vertical } from "@/lib/catalogo/paquete";
import type { VentaAgregada } from "@/lib/catalogo/sugerencias";
import { construirSugerencias } from "@/lib/catalogo/sugerencias";
import { leerCarrito } from "@/lib/carrito/almacen";
import { textoPrecio } from "@/lib/catalogo/texto-precio";
import { AgregarAlCarrito } from "@/components/catalogo/agregar-al-carrito";
import { CLARO, ACENTO } from "@/lib/marca/paleta";

const NOMBRE_VERTICAL: Record<Vertical, string> = {
  manufactura: "Manufactura",
  agroindustria: "Agroindustria de Exportación",
  finanzas_fiscal: "Finanzas/Fiscal",
};

/**
 * H-13: banner "Te puede interesar". No usa similitud semántica de H-05 todavía (queda
 * como mejora futura, consistente con el "si está disponible" condicional de la spec) —
 * `construirSugerencias` ya cae sola al fallback por vertical/escalón (Regla 6b).
 */
export function SugerenciasBanner({ catalogo, masVendidos }: { catalogo: Paquete[]; masVendidos: VentaAgregada[] }) {
  const [sugerencias, setSugerencias] = useState<Paquete[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSugerencias(construirSugerencias({ carrito: leerCarrito(), catalogo, masVendidos }));
  }, [catalogo, masVendidos]);

  // Regla 8 de H-13: nunca un banner vacío, mejor no mostrarlo.
  if (sugerencias.length === 0) {
    return null;
  }

  return (
    <section aria-label="Te puede interesar" className="mb-14">
      <h2 className="text-xl font-medium tracking-tight">Te puede interesar</h2>
      <ul className="mt-5 flex gap-4 overflow-x-auto pb-2">
        {sugerencias.map((paquete) => (
          <li key={paquete.id} className="w-64 shrink-0">
            <article
              className="flex h-full flex-col gap-2 rounded-xl p-5"
              style={{ background: CLARO.superficie, border: `1px solid ${CLARO.borde}`, color: CLARO.texto }}
            >
              <span className="text-xs font-semibold" style={{ color: ACENTO }}>
                {NOMBRE_VERTICAL[paquete.vertical]}
              </span>
              <h3 className="text-sm font-medium leading-snug">{paquete.nombre}</h3>
              <p className="flex-1 text-xs leading-relaxed" style={{ color: CLARO.textoSuave }}>
                {paquete.descripcion}
              </p>
              <p className="text-sm font-semibold">{textoPrecio(paquete)}</p>
              <AgregarAlCarrito paquete={paquete} />
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
