import Link from "next/link";
import { Tarjeta } from "@/components/ui/tarjeta";
import { Insignia } from "@/components/ui/insignia";

const escalones = [
  {
    nombre: "Sprint de diagnóstico",
    texto: "Mapeamos tu dolor operativo y te mostramos qué puede resolver un agente, antes de comprometer presupuesto grande.",
  },
  {
    nombre: 'Implementación "caja blanca"',
    texto: "El agente corre dentro de tu infraestructura y explica cada decisión que toma, lista para que un auditor la revise.",
  },
  {
    nombre: "Licencia y gobernanza continua",
    texto: "Seguimiento, mejoras y control de versiones del agente una vez en producción, sin perder el control de tus datos.",
  },
];

const verticales = [
  { vertical: "manufactura" as const, nombre: "Manufactura", texto: "Mantenimiento y decisiones operativas críticas de planta." },
  { vertical: "agroindustria" as const, nombre: "Agroindustria de Exportación", texto: "Trazabilidad de exportación, de campo a puerto." },
  { vertical: "finanzas_fiscal" as const, nombre: "Finanzas / Fiscal", texto: "Evaluación de riesgo explicable, lista para auditoría." },
];

const CLASE_CTA_PRIMARIO =
  "inline-flex items-center justify-center gap-2 rounded-tarjeta bg-acento px-5 py-2.5 text-sm font-semibold text-acento-texto transition hover:opacity-90";
const CLASE_CTA_SECUNDARIO =
  "inline-flex items-center justify-center gap-2 rounded-tarjeta border border-borde bg-superficie px-5 py-2.5 text-sm font-semibold text-texto transition hover:bg-fondo";

export default function Inicio() {
  return (
    <main>
      <section className="relative overflow-hidden border-b border-borde">
        <RedDeNodos />
        <div className="relative mx-auto max-w-5xl px-4 py-20 sm:py-28">
          <p className="text-sm font-semibold uppercase tracking-widest text-acento">On-premise · Explicable · Auditable</p>
          <h1 className="mt-3 max-w-2xl text-balance text-4xl font-bold sm:text-5xl">
            Agentes de IA que corren dentro de tu infraestructura, no en la nube de alguien más.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-texto-suave">
            Para Manufactura, Agroindustria de Exportación y Finanzas/Fiscal: automatiza decisiones críticas sin exponer tus
            datos ni aceptar una caja negra que un auditor no pueda revisar.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/catalogo" className={CLASE_CTA_PRIMARIO}>
              Ver catálogo
            </Link>
            <a href="#como-funciona" className={CLASE_CTA_SECUNDARIO}>
              Cómo funciona
            </a>
          </div>
        </div>
      </section>

      <section id="como-funciona" className="mx-auto max-w-5xl px-4 py-16">
        <h2 className="text-2xl font-bold">Tres escalones, un mismo agente</h2>
        <p className="mt-2 max-w-xl text-texto-suave">Empezás por donde tiene sentido para tu operación y avanzás cuando estés listo.</p>
        <ol className="mt-8 grid gap-4 sm:grid-cols-3">
          {escalones.map((e, i) => (
            <li key={e.nombre}>
              <Tarjeta className="h-full">
                <Insignia>Paso {i + 1}</Insignia>
                <p className="mt-3 font-semibold">{e.nombre}</p>
                <p className="mt-2 text-sm text-texto-suave">{e.texto}</p>
              </Tarjeta>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-borde bg-fondo">
        <div className="mx-auto max-w-5xl px-4 py-16">
          <h2 className="text-2xl font-bold">Verticales que atendemos</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-3">
            {verticales.map((v) => (
              <li key={v.vertical}>
                <Link href={`/catalogo?vertical=${v.vertical}`} className="block h-full">
                  <Tarjeta className="h-full transition hover:border-acento">
                    <p className="font-semibold">{v.nombre}</p>
                    <p className="mt-2 text-sm text-texto-suave">{v.texto}</p>
                  </Tarjeta>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}

/** Motivo decorativo del hero: red de nodos conectados, evoca "agentes" sin ser una foto de stock. */
function RedDeNodos() {
  const nodos: [number, number][] = [
    [8, 20],
    [22, 55],
    [40, 15],
    [58, 48],
    [78, 22],
    [92, 60],
    [65, 80],
    [30, 85],
  ];
  const aristas: [number, number][] = [
    [0, 1],
    [1, 2],
    [1, 3],
    [2, 4],
    [3, 4],
    [3, 6],
    [4, 5],
    [5, 6],
    [6, 7],
    [1, 7],
  ];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.08]"
    >
      {aristas.map(([a, b], i) => {
        const origen = nodos[a]!;
        const destino = nodos[b]!;
        return (
          <line
            key={i}
            x1={origen[0]}
            y1={origen[1]}
            x2={destino[0]}
            y2={destino[1]}
            stroke="var(--tf-acento)"
            strokeWidth="0.3"
          />
        );
      })}
      {nodos.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.6 : 1} fill="var(--tf-acento)" />
      ))}
    </svg>
  );
}
