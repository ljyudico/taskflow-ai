import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { obtenerCatalogoActual } from "@/lib/catalogo/fuente";
import { guardarOrdenActual } from "@/lib/pedido/fuente";
import { prepararOrdenDesdeFormulario } from "@/lib/pedido/confirmar";
import { Campo } from "@/components/ui/campo";
import { Boton } from "@/components/ui/boton";
import { Tarjeta } from "@/components/ui/tarjeta";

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

export default async function ConfirmarPedido({
  searchParams,
}: {
  searchParams: Promise<ParametrosBusqueda>;
}) {
  const { items, error } = await searchParams;
  const carritoVacio = !items || items === "[]";

  return (
    <main className="mx-auto max-w-lg px-4 py-16">
      <h1 className="text-3xl font-bold">Confirmar pedido</h1>
      <p className="mt-2 text-texto-suave">Dejamos tus datos de contacto para que un asesor te confirme el alcance.</p>

      {carritoVacio ? (
        <Tarjeta className="mt-8">
          <p className="text-peligro">No se puede confirmar la solicitud con el carrito vacío.</p>
        </Tarjeta>
      ) : (
        <form action={confirmarPedido} className="mt-8 grid gap-4">
          <input type="hidden" name="items" defaultValue={items} />
          {error && (
            <Tarjeta className="border-peligro">
              <p className="text-peligro">{error}</p>
            </Tarjeta>
          )}
          <Campo etiqueta="Nombre" name="nombre" required minLength={2} maxLength={120} />
          <Campo etiqueta="Email" name="email" type="email" required />
          <Campo etiqueta="Empresa" name="empresa" required minLength={2} maxLength={120} />
          <Boton type="submit" className="mt-2">
            Confirmar pedido
          </Boton>
        </form>
      )}
    </main>
  );
}
