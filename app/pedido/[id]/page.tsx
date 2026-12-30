import type { Metadata } from "next";
import { obtenerOrdenActual } from "@/lib/pedido/fuente";
import { Tarjeta } from "@/components/ui/tarjeta";
import { Insignia } from "@/components/ui/insignia";

export const metadata: Metadata = { title: "Tu pedido" };

const NOMBRE_ESTADO: Record<string, string> = {
  pendiente_contacto: "Pendiente de contacto",
  pendiente_aprobacion_humana: "En revisión por un asesor",
  aprobada: "Aprobada",
  rechazada: "Rechazada",
};

export default async function VerPedido({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const orden = await obtenerOrdenActual(id);

  if (!orden) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16">
        <h1 className="text-2xl font-bold">Pedido no encontrado</h1>
        <p className="mt-2 text-texto-suave">Revisa el enlace o vuelve al catálogo para armar uno nuevo.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-lg px-4 py-16">
      <h1 className="text-3xl font-bold">Tu pedido</h1>
      <p className="mt-1 text-sm text-texto-suave">#{orden.id}</p>
      <Insignia className="mt-4">{NOMBRE_ESTADO[orden.estado] ?? orden.estado}</Insignia>

      <ul className="mt-6 space-y-3">
        {orden.items.map((item) => (
          <li key={item.paqueteId}>
            <Tarjeta className="flex items-center justify-between">
              <div>
                <p className="font-semibold">{item.nombre}</p>
                <p className="text-sm text-texto-suave">Cantidad: {item.cantidad}</p>
              </div>
              <p className="font-medium">
                {item.subtotal !== null ? `$${item.subtotal.toLocaleString("en-US")} USD/mes` : "Cotización según alcance"}
              </p>
            </Tarjeta>
          </li>
        ))}
      </ul>

      <Tarjeta className="mt-4 flex items-center justify-between">
        <span className="font-semibold">Total orientativo</span>
        <span className="text-lg font-bold">${orden.totalOrientativo.toLocaleString("en-US")} USD/mes</span>
      </Tarjeta>
    </main>
  );
}
