import type { Metadata } from "next";
import { obtenerOrdenActual } from "@/lib/pedido/fuente";
import { EncabezadoSitio } from "@/components/layout/encabezado-sitio";
import { OSCURO, CLARO, ACENTO, PELIGRO_CLARO, EXITO_CLARO } from "@/lib/marca/paleta";

export const metadata: Metadata = { title: "Tu pedido" };

const NOMBRE_ESTADO: Record<string, string> = {
  pendiente_contacto: "Pendiente de contacto",
  pendiente_aprobacion_humana: "En revisión por un asesor",
  aprobada: "Aprobada",
  rechazada: "Rechazada",
};

const COLOR_ESTADO: Record<string, string> = {
  pendiente_contacto: ACENTO,
  pendiente_aprobacion_humana: ACENTO,
  aprobada: EXITO_CLARO,
  rechazada: PELIGRO_CLARO,
};

export default async function VerPedido({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const orden = await obtenerOrdenActual(id);

  if (!orden) {
    return (
      <main style={{ background: CLARO.fondo, color: CLARO.texto }} className="min-h-dvh">
        <div style={{ background: OSCURO.fondo, color: OSCURO.texto }}>
          <EncabezadoSitio />
        </div>
        <div className="mx-auto max-w-lg px-5 py-24 text-center sm:px-8">
          <h1 className="text-3xl font-medium tracking-tight">Pedido no encontrado</h1>
          <p className="mt-3" style={{ color: CLARO.textoSuave }}>
            Revisa el enlace o vuelve al catálogo para armar uno nuevo.
          </p>
        </div>
      </main>
    );
  }

  const colorEstado = COLOR_ESTADO[orden.estado] ?? CLARO.textoSuave;

  return (
    <main style={{ background: CLARO.fondo, color: CLARO.texto }} className="min-h-dvh">
      <div style={{ background: OSCURO.fondo, color: OSCURO.texto }}>
        <EncabezadoSitio />
        <div className="mx-auto max-w-lg px-5 py-14 sm:px-8 sm:py-20">
          <h1 className="text-4xl font-medium tracking-tight sm:text-5xl">Tu pedido</h1>
          <p className="mt-2 text-sm" style={{ color: OSCURO.textoSuave }}>
            #{orden.id}
          </p>
          <span
            className="mt-4 inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold"
            style={{ background: "rgba(255,255,255,0.1)", color: colorEstado }}
          >
            {NOMBRE_ESTADO[orden.estado] ?? orden.estado}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-lg px-5 py-14 sm:px-8 sm:py-20">
        <ul className="space-y-3">
          {orden.items.map((item) => (
            <li key={item.paqueteId}>
              <div
                className="flex items-center justify-between gap-4 rounded-xl p-5"
                style={{ background: CLARO.superficie, border: `1px solid ${CLARO.borde}` }}
              >
                <div>
                  <p className="font-medium">{item.nombre}</p>
                  <p className="mt-1 text-sm" style={{ color: CLARO.textoSuave }}>
                    Cantidad: {item.cantidad}
                  </p>
                </div>
                <p className="font-semibold">
                  {item.subtotal !== null ? `$${item.subtotal.toLocaleString("en-US")} USD/mes` : "Cotización según alcance"}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <div
          className="mt-4 flex items-center justify-between rounded-xl p-5"
          style={{ background: "rgba(0,85,255,0.08)", border: `1px solid ${CLARO.borde}` }}
        >
          <span className="font-medium">Total orientativo</span>
          <span className="text-lg font-semibold" style={{ color: ACENTO }}>
            ${orden.totalOrientativo.toLocaleString("en-US")} USD/mes
          </span>
        </div>
      </div>
    </main>
  );
}
