import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { obtenerCatalogoActual } from "@/lib/catalogo/fuente";
import { guardarOrdenActual } from "@/lib/pedido/fuente";
import { prepararOrdenDesdeFormulario } from "@/lib/pedido/confirmar";
import { Campo } from "@/components/ui/campo";
import { EncabezadoSitio } from "@/components/layout/encabezado-sitio";
import { OSCURO, CLARO, ACENTO, ACENTO_TEXTO, PELIGRO_CLARO } from "@/lib/marca/paleta";

export const metadata: Metadata = { title: "Confirmar pedido" };

type ParametrosBusqueda = { items?: string; error?: string };

async function confirmarPedido(formData: FormData) {
  "use server";

  const datos = {
    items: String(formData.get("items") ?? "[]"),
    nombre: String(formData.get("nombre") ?? ""),
    email: String(formData.get("email") ?? ""),
    empresa: String(formData.get("empresa") ?? ""),
  };

  const catalogo = await obtenerCatalogoActual();
  const resultado = prepararOrdenDesdeFormulario(datos, catalogo);

  if (!resultado.ok) {
    const parametros = new URLSearchParams({ items: datos.items, error: resultado.mensaje });
    redirect(`/pedido/confirmar?${parametros.toString()}`);
  }

  // guardarOrdenActual no está cubierto por el try/catch de prepararOrdenDesdeFormulario
  // (falla de red, Supabase caído, overflow numérico, etc.): sin este catch, la excepción
  // subía sin control al render de Next en vez del flujo de error con mensaje claro (hallazgo
  // HIGH de security-reviewer).
  let id: string;
  try {
    ({ id } = await guardarOrdenActual(resultado.orden));
  } catch (error) {
    console.error("No se pudo guardar el pedido:", error);
    const parametros = new URLSearchParams({
      items: datos.items,
      error: "No se pudo guardar el pedido, intenta de nuevo",
    });
    redirect(`/pedido/confirmar?${parametros.toString()}`);
  }
  redirect(`/pedido/${id}`);
}

const claseCampo = "rounded-md border-[#dde3ec] bg-white px-3 py-2.5 text-[#333333] placeholder:text-[#5b6472]";

export default async function ConfirmarPedido({
  searchParams,
}: {
  searchParams: Promise<ParametrosBusqueda>;
}) {
  const { items, error } = await searchParams;
  const carritoVacio = !items || items === "[]";

  return (
    <main style={{ background: CLARO.fondo, color: CLARO.texto }} className="min-h-dvh">
      <div style={{ background: OSCURO.fondo, color: OSCURO.texto }}>
        <EncabezadoSitio />
        <div className="mx-auto max-w-lg px-5 py-14 sm:px-8 sm:py-20">
          <h1 className="text-4xl font-medium tracking-tight sm:text-5xl">Confirmar pedido</h1>
          <p className="mt-3 text-[17px] leading-relaxed" style={{ color: OSCURO.textoSuave }}>
            Dejanos tus datos de contacto para que un asesor te confirme el alcance.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-lg px-5 py-14 sm:px-8 sm:py-20">
        {carritoVacio ? (
          <div className="rounded-xl p-6" style={{ background: CLARO.superficie, border: `1px solid ${CLARO.borde}` }}>
            <p style={{ color: PELIGRO_CLARO }}>No se puede confirmar la solicitud con el carrito vacío.</p>
          </div>
        ) : (
          <form
            action={confirmarPedido}
            className="grid gap-4 rounded-xl p-6"
            style={{ background: CLARO.superficie, border: `1px solid ${CLARO.borde}` }}
          >
            <input type="hidden" name="items" defaultValue={items} />
            {error && (
              <div className="rounded-md p-3" style={{ background: "rgba(185,28,28,0.1)" }}>
                <p className="text-sm" style={{ color: PELIGRO_CLARO }}>
                  {error}
                </p>
              </div>
            )}
            <Campo etiqueta="Nombre" name="nombre" required minLength={2} maxLength={120} className={claseCampo} />
            <Campo etiqueta="Email" name="email" type="email" required className={claseCampo} />
            <Campo etiqueta="Empresa" name="empresa" required minLength={2} maxLength={120} className={claseCampo} />
            <button
              type="submit"
              className="mt-2 rounded-md py-3 text-[16px] font-semibold transition hover:opacity-90"
              style={{ background: ACENTO, color: ACENTO_TEXTO }}
            >
              Confirmar pedido
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
