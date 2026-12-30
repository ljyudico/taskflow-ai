import Link from "next/link";
import type { Metadata } from "next";
import { obtenerCatalogoActual } from "@/lib/catalogo/fuente";
import { Vertical, type Paquete } from "@/lib/catalogo/paquete";
import { textoPrecio } from "@/lib/catalogo/texto-precio";
import { Tarjeta } from "@/components/ui/tarjeta";
import { Insignia } from "@/components/ui/insignia";
import { AgregarAlCarrito } from "@/components/catalogo/agregar-al-carrito";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Catálogo" };

const NOMBRE_VERTICAL: Record<Vertical, string> = {
  manufactura: "Manufactura",
  agroindustria: "Agroindustria de Exportación",
  finanzas_fiscal: "Finanzas/Fiscal",
};

const NOMBRE_ESCALON: Record<Paquete["escalon"], string> = {
  sprint_diagnostico: "Sprint de diagnóstico",
  implementacion: "Implementación",
  licencia: "Licencia y gobernanza",
};

function agruparPorVertical(paquetes: Paquete[]): Map<Vertical, Paquete[]> {
  const grupos = new Map<Vertical, Paquete[]>();
  for (const paquete of paquetes) {
    grupos.set(paquete.vertical, [...(grupos.get(paquete.vertical) ?? []), paquete]);
  }
  return grupos;
}

export default async function Catalogo({
  searchParams,
}: {
  searchParams: Promise<{ vertical?: string }>;
}) {
  const { vertical: filtroCrudo } = await searchParams;
  const filtro = Vertical.safeParse(filtroCrudo).success ? (filtroCrudo as Vertical) : undefined;

  const catalogo = await obtenerCatalogoActual();
  const visibles = filtro ? catalogo.filter((p) => p.vertical === filtro) : catalogo;
  const grupos = agruparPorVertical(visibles);

  return (
    <main className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="text-3xl font-bold">Catálogo</h1>
      <p className="mt-2 text-texto-suave">Escalones de servicio por vertical. No es stock físico.</p>

      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Filtrar por vertical">
        <Link
          href="/catalogo"
          aria-current={!filtro ? "page" : undefined}
          className={cn(
            "rounded-full border px-3 py-1 text-sm",
            !filtro ? "border-acento bg-acento text-acento-texto" : "border-borde text-texto-suave",
          )}
        >
          Todas
        </Link>
        {Vertical.options.map((v) => (
          <Link
            key={v}
            href={`/catalogo?vertical=${v}`}
            aria-current={filtro === v ? "page" : undefined}
            className={cn(
              "rounded-full border px-3 py-1 text-sm",
              filtro === v ? "border-acento bg-acento text-acento-texto" : "border-borde text-texto-suave",
            )}
          >
            {NOMBRE_VERTICAL[v]}
          </Link>
        ))}
      </nav>

      {visibles.length === 0 ? (
        <p className="mt-10 text-texto-suave">No hay paquetes para esta vertical todavía.</p>
      ) : (
        <div className="mt-10 space-y-10">
          {[...grupos.entries()].map(([vertical, paquetes]) => (
            <section key={vertical}>
              <h2 className="text-xl font-semibold">{NOMBRE_VERTICAL[vertical]}</h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {paquetes.map((paquete) => (
                  <li key={paquete.id}>
                    <Tarjeta className="flex h-full flex-col gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Insignia>{NOMBRE_ESCALON[paquete.escalon]}</Insignia>
                        {!paquete.disponible && <Insignia className="text-peligro">No disponible</Insignia>}
                      </div>
                      <h3 className="font-semibold">{paquete.nombre}</h3>
                      <p className="flex-1 text-sm text-texto-suave">{paquete.descripcion}</p>
                      <p className="font-medium">{textoPrecio(paquete)}</p>
                      {paquete.disponible ? (
                        <AgregarAlCarrito paquete={paquete} />
                      ) : (
                        <p className="text-sm text-peligro">No disponible para esta vertical por ahora.</p>
                      )}
                    </Tarjeta>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
