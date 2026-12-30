"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { EncabezadoSitio } from "@/components/layout/encabezado-sitio";
import { IsotipoAxioma } from "@/components/marca/isotipo-axioma";
import { OSCURO, CLARO, ACENTO, ACENTO_TEXTO } from "@/lib/marca/paleta";

type VerticalId = "manufactura" | "agroindustria" | "finanzas_fiscal";

const ejemplos = [
  {
    agente: "Agente de Mantenimiento",
    decision: "Revisar el rodamiento antes del próximo turno",
    razones: [
      { texto: "Vibración en aumento", ancho: "92%" },
      { texto: "Temperatura fuera de rango", ancho: "61%" },
      { texto: "Historial de la máquina", ancho: "34%" },
    ],
    flujo: ["Dato", "Razón", "Decisión", "Listo para auditoría"],
    fondo: CLARO.superficie,
    texto: CLARO.texto,
    textoSuave: CLARO.textoSuave,
    borde: CLARO.borde,
    barra: ACENTO,
    destacado: ACENTO,
  },
  {
    agente: "Agente de Trazabilidad",
    decision: "Retener el lote hasta completar su certificado",
    razones: [
      { texto: "Falta un documento de origen", ancho: "95%" },
      { texto: "Requisito del país de destino", ancho: "70%" },
      { texto: "Fecha de embarque cercana", ancho: "40%" },
    ],
    flujo: ["Campo", "Empaque", "Revisión", "Puerto"],
    fondo: ACENTO,
    texto: ACENTO_TEXTO,
    textoSuave: "#CFE0FF",
    borde: "#3D7BFF",
    barra: "#ffffff",
    destacado: "#ffffff",
  },
  {
    agente: "Agente de Riesgo",
    decision: "Pasar la operación a revisión humana",
    razones: [
      { texto: "Monto fuera del patrón", ancho: "88%" },
      { texto: "Proveedor sin historial", ancho: "66%" },
      { texto: "Factura con datos distintos", ancho: "45%" },
    ],
    flujo: ["Monto", "Historial", "Revisión", "Humano"],
    fondo: CLARO.superficie,
    texto: CLARO.texto,
    textoSuave: CLARO.textoSuave,
    borde: CLARO.borde,
    barra: OSCURO.fondo,
    destacado: OSCURO.fondo,
  },
];

/** Colores del panel de cada vertical (fondo + texto legible sobre ese fondo), en el mismo
 * orden que `verticales`: compartidos por PanelVertical y el bloque de texto que va encima. */
const FONDOS_PANEL = [OSCURO.fondo, ACENTO, CLARO.superficie];
const TEXTOS_PANEL = [OSCURO.texto, ACENTO_TEXTO, CLARO.texto];
const SUAVES_PANEL = [OSCURO.textoSuave, "#CFE0FF", CLARO.textoSuave];

const verticales: { id: VerticalId; nombre: string; texto: string }[] = [
  { id: "manufactura", nombre: "Manufactura", texto: "Mantenimiento y decisiones operativas críticas de planta." },
  { id: "agroindustria", nombre: "Agroindustria de Exportación", texto: "Trazabilidad de exportación, de campo a puerto." },
  { id: "finanzas_fiscal", nombre: "Finanzas / Fiscal", texto: "Evaluación de riesgo explicable, lista para auditoría." },
];

const escalones = [
  {
    nombre: "Sprint de diagnóstico",
    texto: "Mapeamos tu dolor operativo y te mostramos qué puede resolver un agente, antes de comprometer presupuesto grande.",
    alto: "min-h-[260px]",
    fondo: CLARO.superficie,
    texto_: CLARO.texto,
    insignia: ACENTO,
  },
  {
    nombre: 'Implementación "caja blanca"',
    texto: "El agente corre dentro de tu infraestructura y explica cada decisión que toma, lista para que un auditor la revise.",
    alto: "min-h-[325px]",
    fondo: ACENTO,
    texto_: ACENTO_TEXTO,
    insignia: ACENTO_TEXTO,
  },
  {
    nombre: "Licencia y gobernanza continua",
    texto: "Seguimiento, mejoras y control de versiones del agente una vez en producción, sin perder el control de tus datos.",
    alto: "min-h-[390px]",
    fondo: OSCURO.fondo,
    texto_: OSCURO.texto,
    insignia: "#8fa8c8",
  },
];

export default function Inicio() {
  const [slide, setSlide] = useState(0);
  const [vertical, setVertical] = useState<VerticalId>("agroindustria");

  const siguiente = () => setSlide((s) => (s + 1) % ejemplos.length);
  const anterior = () => setSlide((s) => (s + ejemplos.length - 1) % ejemplos.length);

  const claseCtaPrimario = "inline-flex items-center justify-center gap-2 rounded-md px-8 py-5 text-[17px] font-semibold transition hover:opacity-90";
  const claseCtaSecundario = "inline-flex items-center justify-center gap-2 rounded-md border px-8 py-5 text-[17px] font-semibold transition";

  return (
    <main style={{ background: OSCURO.fondo, color: OSCURO.texto }}>
      {/* Fondo decorativo: red de nodos de servidor, en los bordes del propio token --tf-borde oscuro */}
      <div className="relative">
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
          <defs>
            <pattern id="rack" width="180" height="112" patternUnits="userSpaceOnUse">
              <g fill="none" stroke={OSCURO.borde} strokeWidth="1">
                <rect x="7" y="5" width="166" height="22" rx="4" />
                <rect x="7" y="33" width="166" height="22" rx="4" />
                <rect x="7" y="61" width="166" height="22" rx="4" />
                <rect x="7" y="89" width="166" height="22" rx="4" />
              </g>
              <circle cx="19" cy="16" r="2.5" fill={OSCURO.borde} />
              <circle cx="19" cy="72" r="2.5" fill={OSCURO.borde} />
              <circle cx="19" cy="100" r="2.5" fill={OSCURO.borde} />
              <circle cx="19" cy="44" r="2.5" fill={ACENTO} />
            </pattern>
            <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={OSCURO.fondo} stopOpacity="0" />
              <stop offset="0.8" stopColor={OSCURO.fondo} stopOpacity="0.55" />
              <stop offset="1" stopColor={OSCURO.fondo} />
            </linearGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#rack)" />
          <rect width="100%" height="100%" fill="url(#fade)" />
        </svg>

        <EncabezadoSitio />

        <section id="inicio" className="relative flex flex-col items-center px-5 pb-0 pt-10 text-center sm:pt-16">
          <Image
            src="/imagenes/axioma-isotipo.png"
            alt="Isotipo de AXIOMA AI: tres nodos de luz conectados formando la letra A"
            width={738}
            height={403}
            priority
            className="h-auto w-full max-w-[460px] sm:max-w-[620px]"
          />
          <p className="mt-8 text-sm font-semibold uppercase tracking-[0.2em]" style={{ color: ACENTO }}>
            On-premise · Explicable · Auditable
          </p>
          <h1 className="mt-5 max-w-4xl text-balance text-4xl font-medium leading-[1.05] tracking-tight sm:text-6xl">
            Agentes de IA que corren dentro de tu infraestructura, no en la nube de alguien más.
          </h1>
          <p className="mt-6 max-w-xl text-[17px] leading-relaxed" style={{ color: OSCURO.textoSuave }}>
            Para Manufactura, Agroindustria de Exportación y Finanzas/Fiscal: automatiza decisiones críticas sin exponer
            tus datos ni aceptar una caja negra que un auditor no pueda revisar.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/catalogo" className={claseCtaPrimario} style={{ background: ACENTO, color: ACENTO_TEXTO }}>
              Ver catálogo
            </Link>
            <a
              href="#como-funciona"
              className={claseCtaSecundario}
              style={{ borderColor: OSCURO.borde, background: OSCURO.fondo, color: OSCURO.texto }}
            >
              Cómo funciona
            </a>
          </div>
        </section>

        {/* Carrusel de ejemplos: tres decisiones explicadas, una por vertical */}
        <section aria-label="Ejemplos de decisiones explicadas" className="relative mt-14 flex justify-center px-4">
          <div className="relative grid w-full max-w-[640px] justify-center">
            {ejemplos.map((ej, i) => {
              const offset = (i - slide + ejemplos.length) % ejemplos.length;
              const estilo =
                offset === 0
                  ? { transform: "translate(0, 0) rotate(0deg)", filter: "brightness(1)", zIndex: 3 }
                  : offset === 1
                    ? { transform: "translate(104%, 26px) rotate(2.5deg)", filter: "brightness(0.5)", zIndex: 1 }
                    : { transform: "translate(-104%, 26px) rotate(-2.5deg)", filter: "brightness(0.5)", zIndex: 1 };
              return (
                <article
                  key={ej.agente}
                  aria-hidden={offset !== 0}
                  style={{
                    gridArea: "1 / 1",
                    transition: "transform .55s cubic-bezier(.2,.7,.2,1), filter .55s",
                    background: ej.fondo,
                    color: ej.texto,
                    ...estilo,
                  }}
                  className="box-border flex flex-col gap-7 rounded-xl p-7"
                >
                  <div className="flex items-center justify-between gap-4 text-sm font-medium">
                    <span>{ej.agente}</span>
                    <span style={{ color: ej.textoSuave }}>Ejemplo</span>
                  </div>
                  <div className="grid gap-6 sm:grid-cols-2">
                    <h2 className="m-0 text-2xl font-medium leading-tight tracking-tight sm:text-[32px]">{ej.decision}</h2>
                    <div className="flex flex-col gap-3 text-sm">
                      <span className="font-semibold">Por qué lo decidió</span>
                      {ej.razones.map((r) => (
                        <div key={r.texto}>
                          {r.texto}
                          <div className="mt-1.5 h-2 rounded" style={{ width: r.ancho, background: ej.barra }} />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div
                    className="flex flex-wrap gap-x-4 gap-y-2 border-t pt-4 text-sm"
                    style={{ borderColor: ej.borde, color: ej.textoSuave }}
                  >
                    {ej.flujo.map((paso, j) => (
                      <span key={paso} style={j === ej.flujo.length - 1 ? { fontWeight: 600, color: ej.destacado } : undefined}>
                        {paso}
                        {j < ej.flujo.length - 1 ? <span aria-hidden="true" className="ml-4">→</span> : null}
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
        <div className="relative mt-9 flex justify-center gap-3 pb-20">
          <button
            type="button"
            aria-label="Ejemplo anterior"
            onClick={anterior}
            className="grid h-12 w-12 place-items-center rounded-full border"
            style={{ borderColor: OSCURO.borde, color: OSCURO.texto }}
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 10H4M9 5l-5 5 5 5" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Ejemplo siguiente"
            onClick={siguiente}
            className="grid h-12 w-12 place-items-center rounded-full border"
            style={{ borderColor: OSCURO.borde, color: OSCURO.texto }}
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 10h12M11 5l5 5-5 5" />
            </svg>
          </button>
        </div>

        {/* Principios */}
        <section aria-label="Principios" className="relative mx-auto grid max-w-5xl grid-cols-1 gap-10 px-6 pb-20 text-center sm:grid-cols-3">
          {[
            { titulo: "On-premise", texto: "Corre en tus servidores. Tus datos no salen de ahí." },
            { titulo: "Explicable", texto: "Cada decisión llega con sus razones a la vista." },
            { titulo: "Auditable", texto: "Todo queda listo para que un auditor lo revise." },
          ].map((p) => (
            <div key={p.titulo}>
              <h2 className="m-0 text-4xl font-medium tracking-tight">{p.titulo}</h2>
              <p className="mx-auto mt-3 max-w-[260px] text-[15px] leading-relaxed" style={{ color: OSCURO.textoSuave }}>
                {p.texto}
              </p>
            </div>
          ))}
        </section>
      </div>

      {/* Verticales: tabs + panel que crece, sección clara */}
      <section id="verticales" className="px-5 py-20 sm:px-8 sm:py-28" style={{ background: CLARO.superficie, color: CLARO.texto }}>
        <IsotipoAxioma variante="claro" className="mx-auto h-10 w-10" />
        <h2 className="m-0 mt-4 text-center text-[34px] font-medium tracking-tight sm:text-5xl">Verticales que atendemos</h2>
        <div className="mx-auto mt-9 flex max-w-3xl flex-wrap justify-center gap-2">
          {verticales.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={vertical === v.id}
              onClick={() => setVertical(v.id)}
              className="rounded-full px-5 py-3 text-[15px] transition"
              style={{ background: vertical === v.id ? "rgba(0,85,255,0.12)" : "transparent", color: CLARO.texto }}
            >
              {v.nombre}
            </button>
          ))}
        </div>
        <div className="mx-auto mt-10 flex max-w-6xl flex-col gap-4 sm:h-[460px] sm:flex-row">
          {verticales.map((v, i) => (
            <article
              key={v.id}
              style={{ transition: "flex-grow .5s cubic-bezier(.2,.7,.2,1)", flexGrow: vertical === v.id ? 2.3 : 1 }}
              className="relative min-h-[260px] min-w-0 flex-1 overflow-hidden rounded-xl"
            >
              <PanelVertical indice={i} />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4"
                style={{ background: `linear-gradient(to top, ${FONDOS_PANEL[i]} 35%, transparent 100%)` }}
              />
              <div className="relative flex h-full flex-col justify-end gap-4 p-7" style={{ color: TEXTOS_PANEL[i] }}>
                <h3 className="m-0 text-2xl font-medium tracking-tight sm:text-[27px]">{v.nombre}</h3>
                <p className="m-0 max-w-[320px] text-[16px] leading-relaxed" style={{ color: SUAVES_PANEL[i] }}>
                  {v.texto}
                </p>
                <Link
                  href={`/catalogo?vertical=${v.id}`}
                  className="inline-flex w-fit items-center gap-1 py-2 text-[16px] font-semibold"
                  style={{ color: TEXTOS_PANEL[i] }}
                >
                  Ver agentes <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Cómo funciona: escalones con altura creciente, sección clara */}
      <section id="como-funciona" className="px-5 py-20 sm:px-8 sm:py-28" style={{ background: CLARO.fondo, color: CLARO.texto }}>
        <div className="mx-auto max-w-6xl">
          <IsotipoAxioma variante="claro" className="h-10 w-10" />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <h2 className="m-0 max-w-[480px] text-[34px] font-medium tracking-tight sm:text-5xl">Tres escalones, un mismo agente</h2>
            <p className="m-0 max-w-[480px] text-[17px] leading-relaxed" style={{ color: CLARO.textoSuave }}>
              Empezás por donde tiene sentido para tu operación y avanzás cuando estés listo.
            </p>
          </div>
          <ol className="mt-14 grid items-end gap-5 sm:grid-cols-3">
            {escalones.map((e, i) => (
              <li
                key={e.nombre}
                className={`box-border flex flex-col gap-3 rounded-xl p-7 ${e.alto}`}
                style={{ background: e.fondo, color: e.texto_ }}
              >
                <span className="text-[15px] font-semibold" style={{ color: e.insignia }}>
                  Paso {i + 1}
                </span>
                <h3 className="m-0 text-[25px] font-medium leading-tight tracking-tight">{e.nombre}</h3>
                <p className="m-0 text-[16px] leading-relaxed opacity-90">{e.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="flex flex-col items-center gap-9 px-5 py-24 text-center sm:py-32">
        <IsotipoAxioma variante="oscuro" className="h-10 w-10" />
        <h2 className="m-0 max-w-3xl text-balance text-4xl font-medium leading-tight tracking-tight sm:text-6xl">
          Encuentra el sistema multiagente para tu operación
        </h2>
        <Link href="/catalogo" className={claseCtaPrimario} style={{ background: CLARO.superficie, color: OSCURO.fondo }}>
          Ver catálogo
        </Link>
      </section>
      <footer
        className="flex flex-wrap items-center justify-between gap-4 border-t px-5 py-7 text-[15px] sm:px-8"
        style={{ borderColor: OSCURO.borde, color: OSCURO.textoSuave }}
      >
        <span className="flex items-center gap-2 font-semibold" style={{ color: OSCURO.texto }}>
          <IsotipoAxioma variante="oscuro" className="h-5 w-5" />
          AXIOMA AI
        </span>
        <div className="flex flex-wrap gap-6">
          <a href="#verticales">Verticales</a>
          <a href="#como-funciona">Cómo funciona</a>
        </div>
      </footer>
    </main>
  );
}

/** Fondo decorativo de cada panel de vertical: solo colores de marca (acento, azul eléctrico, blanco). */
function PanelVertical({ indice }: { indice: number }) {
  return (
    <div className="absolute inset-0" style={{ background: FONDOS_PANEL[indice] }}>
      <svg aria-hidden="true" viewBox="0 0 760 330" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[330px] w-full">
        {indice === 0 ? (
          <>
            <path d="M130 250V120l90 54v-54l90 54v-54l90 54v-54l90 54V60h54v190z" fill={OSCURO.superficie} />
            <rect x="0" y="250" width="760" height="16" fill={ACENTO} />
            <g fill={OSCURO.borde}>
              {[70, 194, 318, 442, 566, 690].map((cx) => (
                <circle key={cx} cx={cx} cy="288" r="13" />
              ))}
            </g>
          </>
        ) : indice === 1 ? (
          <>
            <g fill="#CFE0FF">
              <rect x="244" y="152" width="66" height="38" />
              <rect x="316" y="152" width="66" height="38" />
              <rect x="388" y="152" width="66" height="38" />
              <rect x="316" y="108" width="66" height="38" />
            </g>
            <rect x="388" y="108" width="66" height="38" fill="#ffffff" />
            <path d="M190 196h400l-44 74H236z" fill={OSCURO.fondo} />
          </>
        ) : (
          <>
            <g fill={CLARO.borde}>
              <rect x="70" y="230" width="68" height="100" />
              <rect x="160" y="190" width="68" height="140" />
              <rect x="250" y="214" width="68" height="116" />
              <rect x="430" y="176" width="68" height="154" />
              <rect x="520" y="206" width="68" height="124" />
              <rect x="610" y="150" width="68" height="180" />
            </g>
            <rect x="340" y="110" width="68" height="220" fill={ACENTO} />
          </>
        )}
      </svg>
    </div>
  );
}
