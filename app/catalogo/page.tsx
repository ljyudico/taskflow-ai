import Link from "next/link";
import type { Metadata } from "next";
import { obtenerCatalogoActual, obtenerVentasAgregadasActuales } from "@/lib/catalogo/fuente";
import { Vertical, type Paquete } from "@/lib/catalogo/paquete";
import { textoPrecio } from "@/lib/catalogo/texto-precio";
import { AgregarAlCarrito } from "@/components/catalogo/agregar-al-carrito";
import { SugerenciasBanner } from "@/components/catalogo/sugerencias-banner";
import { EncabezadoSitio } from "@/components/layout/encabezado-sitio";
import { OSCURO, CLARO, ACENTO, PELIGRO_CLARO, PELIGRO_OSCURO } from "@/lib/marca/paleta";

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

/** Mismo criterio visual que los "Tres escalones" del inicio: cada escalón se distingue por
 * color, no solo por texto, para que las tarjetas del catálogo no luzcan todas iguales. */
const ESTILO_ESCALON: Record<
  Paquete["escalon"],
  { fondo: string; texto: string; textoSuave: string; borde: string; insignia: string; insigniaFondo: string; peligro: string; boton?: string }
> = {
  sprint_diagnostico: {
    fondo: CLARO.superficie,
    texto: CLARO.texto,
    textoSuave: CLARO.textoSuave,
    borde: CLARO.borde,
    insignia: ACENTO,
    insigniaFondo: "rgba(0,85,255,0.1)",
    peligro: PELIGRO_CLARO,
  },
  implementacion: {
    fondo: ACENTO,
    texto: "#ffffff",
    textoSuave: "#CFE0FF",
    borde: "#3D7BFF",
    insignia: "#ffffff",
    insigniaFondo: "rgba(255,255,255,0.18)",
    peligro: PELIGRO_OSCURO,
    // El botón "primario" del design system usa el mismo azul de acento: sobre esta
    // tarjeta (ya azul) se invierte a blanco para que no se funda con el fondo.
    boton: "bg-white text-[#0055ff] hover:bg-white/90",
  },
  licencia: {
    fondo: OSCURO.fondo,
    texto: "#ffffff",
    textoSuave: OSCURO.textoSuave,
    borde: OSCURO.borde,
    insignia: "#ffffff",
    insigniaFondo: "rgba(255,255,255,0.14)",
    peligro: PELIGRO_OSCURO,
  },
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

  const [catalogo, masVendidos] = await Promise.all([obtenerCatalogoActual(), obtenerVentasAgregadasActuales()]);
  const visibles = filtro ? catalogo.filter((p) => p.vertical === filtro) : catalogo;
  const grupos = agruparPorVertical(visibles);

  return (
    <main style={{ background: CLARO.fondo, color: CLARO.texto }} className="min-h-dvh">
      <div style={{ background: OSCURO.fondo, color: OSCURO.texto }}>
        <EncabezadoSitio />
        <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
          <h1 className="text-4xl font-medium tracking-tight sm:text-5xl">Catálogo</h1>
          <p className="mt-3 max-w-xl text-[17px] leading-relaxed" style={{ color: OSCURO.textoSuave }}>
            Escalones de servicio por vertical. No es stock físico.
          </p>

          <nav className="mt-8 flex flex-wrap gap-2" aria-label="Filtrar por vertical">
            <Link
              href="/catalogo"
              aria-current={!filtro ? "page" : undefined}
              className="rounded-full px-4 py-2 text-sm font-medium transition"
              style={
                !filtro
                  ? { background: ACENTO, color: "#ffffff" }
                  : { border: `1px solid ${OSCURO.borde}`, color: OSCURO.textoSuave }
              }
            >
              Todas
            </Link>
            {Vertical.options.map((v) => (
              <Link
                key={v}
                href={`/catalogo?vertical=${v}`}
                aria-current={filtro === v ? "page" : undefined}
                className="rounded-full px-4 py-2 text-sm font-medium transition"
                style={
                  filtro === v
                    ? { background: ACENTO, color: "#ffffff" }
                    : { border: `1px solid ${OSCURO.borde}`, color: OSCURO.textoSuave }
                }
              >
                {NOMBRE_VERTICAL[v]}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
        <SugerenciasBanner catalogo={catalogo} masVendidos={masVendidos} />
        {visibles.length === 0 ? (
          <p style={{ color: CLARO.textoSuave }}>No hay paquetes para esta vertical todavía.</p>
        ) : (
          <div className="space-y-14">
            {[...grupos.entries()].map(([vertical, paquetes]) => (
              <section key={vertical}>
                <h2 className="text-2xl font-medium tracking-tight">{NOMBRE_VERTICAL[vertical]}</h2>
                <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
  {paquetes.map((paquete) => {
                    const estilo = ESTILO_ESCALON[paquete.escalon];
                    return (
                      <li key={paquete.id}>
                        <article
                          className="flex h-full flex-col gap-3 rounded-xl p-6"
                          style={{ background: estilo.fondo, color: estilo.texto, border: `1px solid ${estilo.borde}` }}
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
                              style={{ background: estilo.insigniaFondo, color: estilo.insignia }}
                            >
                              {NOMBRE_ESCALON[paquete.escalon]}
                            </span>
                            {!paquete.disponible && (
                              <span
                                className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
                                style={{ background: "rgba(185,28,28,0.14)", color: estilo.peligro }}
                              >
                                No disponible
                              </span>
                            )}
                          </div>
                          <h3 className="text-lg font-medium tracking-tight">{paquete.nombre}</h3>
                          <p className="flex-1 text-sm leading-relaxed" style={{ color: estilo.textoSuave }}>
                            {paquete.descripcion}
                          </p>
                          <p className="font-semibold">{textoPrecio(paquete)}</p>
                          {paquete.disponible ? (
                            <AgregarAlCarrito paquete={paquete} className={estilo.boton} />
                          ) : (
                            <p className="text-sm" style={{ color: estilo.peligro }}>
                              No disponible para esta vertical por ahora.
                            </p>
                          )}
                        </article>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
