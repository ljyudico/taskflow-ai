import { EncabezadoSitio } from "@/components/layout/encabezado-sitio";
import { OSCURO, CLARO } from "@/lib/marca/paleta";

export default function CargandoCatalogo() {
  return (
    <main style={{ background: CLARO.fondo }} className="min-h-dvh">
      <div style={{ background: OSCURO.fondo }}>
        <EncabezadoSitio />
        <div className="mx-auto max-w-5xl animate-pulse px-5 py-14 sm:px-8 sm:py-20">
          <div className="h-10 w-48 rounded" style={{ background: OSCURO.textoSuave, opacity: 0.3 }} />
          <div className="mt-3 h-4 w-72 rounded" style={{ background: OSCURO.textoSuave, opacity: 0.2 }} />
        </div>
      </div>
      <div className="mx-auto max-w-5xl animate-pulse px-5 py-14 sm:px-8 sm:py-20">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-48 rounded-xl" style={{ background: CLARO.superficie, border: `1px solid ${CLARO.borde}` }} />
          ))}
        </div>
      </div>
    </main>
  );
}
