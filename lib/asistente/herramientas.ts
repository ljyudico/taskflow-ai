import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { leerEnv } from "@/lib/env";
import type { ContextoAgente } from "@/lib/agente/contexto";
import { obtenerCatalogoActual } from "@/lib/catalogo/fuente";
import { obtenerOrdenActual } from "@/lib/pedido/fuente";
import { lineasDelCarrito, ItemCarrito } from "@/lib/carrito/carrito";
import { validarConsulta } from "@/lib/busqueda/consulta";

export type ResultadoHerramienta<T> = { ok: true; data: T } | { ok: false; error: string };

/** Nunca lanza: una falla de la acción (red, timeout, lo que sea) se refleja como ok: false (C3). */
export async function ejecutarHerramienta<T>(accion: () => Promise<T>): Promise<ResultadoHerramienta<T>> {
  try {
    return { ok: true, data: await accion() };
  } catch (error) {
    const mensaje = error instanceof Error ? error.message : String(error);
    return { ok: false, error: mensaje || "Error desconocido" };
  }
}

/** Serializa un ResultadoHerramienta como string: lo que espera devolver una herramienta LangChain. */
async function comoTexto<T>(accion: () => Promise<T>): Promise<string> {
  return JSON.stringify(await ejecutarHerramienta(accion));
}

/**
 * Reusa H-05: llama a la Edge Function `buscar` (la única pieza que puede generar el
 * embedding, vía Supabase.ai en Deno — Next.js/Node no puede). Máx. 300 chars, misma
 * validación que `validarConsulta` (C7, Regla 9 de H-06).
 */
export function crearHerramientaBuscarProductos(_contexto: ContextoAgente) {
  return tool(
    async ({ texto }) =>
      comoTexto(async () => {
        validarConsulta({ texto });
        const env = leerEnv();
        if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
          throw new Error("Configuración de búsqueda no disponible");
        }
        const respuesta = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/buscar`, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ texto }),
        });
        if (!respuesta.ok) {
          throw new Error("No se pudo buscar en el catálogo");
        }
        return respuesta.json();
      }),
    {
      name: "buscar_productos",
      description: "Busca paquetes del catálogo por descripción en lenguaje natural (máx. 300 caracteres).",
      // Mismo tope que validarConsulta, pero ya en el schema (defensa en profundidad: hallazgo
      // MEDIUM de security-reviewer — el comentario del límite no alcanza, tiene que exigirlo código).
      schema: z.object({ texto: z.string().max(300) }),
    },
  );
}

/** Reusa H-01: trae el catálogo actual y devuelve un paquete por id. */
export function crearHerramientaVerProducto(_contexto: ContextoAgente) {
  return tool(
    ({ paqueteId }) =>
      comoTexto(async () => {
        const catalogo = await obtenerCatalogoActual();
        return catalogo.find((p) => p.id === paqueteId) ?? null;
      }),
    {
      name: "ver_producto",
      description: "Devuelve el paquete del catálogo con ese id, o null si no existe.",
      schema: z.object({ paqueteId: z.string().uuid() }),
    },
  );
}

/** Reusa H-02: el carrito viene del ContextoAgente (Regla 6), nunca de lo que pase el modelo. */
export function crearHerramientaVerCarrito(contexto: ContextoAgente) {
  return tool(
    () =>
      comoTexto(async () => {
        const catalogo = await obtenerCatalogoActual();
        return lineasDelCarrito(contexto.carrito, catalogo);
      }),
    {
      name: "ver_carrito",
      description: "Devuelve las líneas del carrito actual del visitante, con el paquete y el subtotal de cada una.",
      schema: z.object({}),
    },
  );
}

/**
 * No escribe nada (Regla 4): valida que el paquete exista y esté disponible, y devuelve el
 * `efecto` para que el servidor lo aplique — nunca muta el carrito ella misma.
 */
export function crearHerramientaAgregarAlCarrito(_contexto: ContextoAgente) {
  return tool(
    ({ paqueteId, cantidad }) =>
      comoTexto(async () => {
        const catalogo = await obtenerCatalogoActual();
        const paquete = catalogo.find((p) => p.id === paqueteId);
        if (!paquete) {
          throw new Error(`El paquete ${paqueteId} ya no existe en el catálogo`);
        }
        if (!paquete.disponible) {
          throw new Error(`El paquete "${paquete.nombre}" no está disponible`);
        }
        return { efecto: "agregar_al_carrito" as const, paqueteId, cantidad };
      }),
    {
      name: "agregar_al_carrito",
      description: "Propone agregar un paquete al carrito (cantidad 1-10); no lo agrega directamente.",
      schema: z.object({ paqueteId: z.string().uuid(), cantidad: ItemCarrito.shape.cantidad.max(10).min(1) }),
    },
  );
}

/** Reusa H-03: solo por id de orden que el visitante ya tiene (v3: sin sesión de comprador). */
export function crearHerramientaEstadoPedido(_contexto: ContextoAgente) {
  return tool(
    ({ pedidoId }) => comoTexto(() => obtenerOrdenActual(pedidoId)),
    {
      name: "estado_pedido",
      description: "Devuelve el estado de un pedido dado su id, o null si no existe.",
      schema: z.object({ pedidoId: z.string().uuid() }),
    },
  );
}
