import Link from "next/link";
import { IsotipoAxioma } from "@/components/marca/isotipo-axioma";
import { OSCURO, CLARO } from "@/lib/marca/paleta";

/** Barra superior oscura común a las páginas públicas (inicio, catálogo). Mantiene una sola
 * fuente de verdad para el encabezado en vez de repetirlo en cada página. */
export function EncabezadoSitio() {
  return (
    <header
      className="relative flex items-center justify-between gap-6 px-5 py-5 sm:px-8"
      style={{ background: OSCURO.fondo, color: OSCURO.texto, borderBottom: `1px solid ${OSCURO.borde}` }}
    >
      <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
        <IsotipoAxioma variante="oscuro" className="h-7 w-7" />
        AXIOMA AI
      </Link>
      <nav className="hidden items-center gap-10 text-[15px] font-medium sm:flex">
        <Link href="/catalogo" style={{ color: OSCURO.textoSuave }}>
          Catálogo
        </Link>
        <Link href="/#como-funciona" style={{ color: OSCURO.textoSuave }}>
          Cómo funciona
        </Link>
      </nav>
      <Link
        href="/catalogo"
        className="hidden rounded-md px-5 py-3 text-sm font-semibold sm:inline-flex"
        style={{ background: CLARO.superficie, color: OSCURO.fondo }}
      >
        Ver catálogo
      </Link>
    </header>
  );
}
