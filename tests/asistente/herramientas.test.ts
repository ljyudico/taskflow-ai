import { describe, expect, it, vi, afterEach } from "vitest";
import {
  ejecutarHerramienta,
  crearHerramientaBuscarProductos,
  crearHerramientaVerProducto,
  crearHerramientaVerCarrito,
  crearHerramientaAgregarAlCarrito,
  crearHerramientaEstadoPedido,
} from "@/lib/asistente/herramientas";
import type { ContextoAgente } from "@/lib/agente/contexto";
import { guardarOrdenActual } from "@/lib/pedido/fuente";

// Fixture de DATOS_MODO=memoria (lib/catalogo/catalogo-memoria.json): ids reales para probar
// las herramientas sin mocks, igual que el resto del proyecto prueba lib/catalogo/fuente.ts.
const PAQUETE_DISPONIBLE = "a1111111-1111-4111-8111-111111111101"; // Sprint de diagnóstico Manufactura
const PAQUETE_NO_DISPONIBLE = "a1111111-1111-4111-8111-111111111106";

function contextoDePrueba(overrides: Partial<ContextoAgente> = {}): ContextoAgente {
  return { conversacionId: "11111111-1111-4111-8111-111111111111", carrito: { items: [] }, ...overrides };
}

describe("ejecutarHerramienta", () => {
  it("con una acción exitosa, devuelve ok: true con el dato (C1)", async () => {
    const resultado = await ejecutarHerramienta(async () => ({ paquetes: 3 }));

    expect(resultado).toEqual({ ok: true, data: { paquetes: 3 } });
  });

  it("con una acción que falla (timeout) con un Error, devuelve exactamente error.message, sin el prefijo 'Error:' (C3)", async () => {
    const resultado = await ejecutarHerramienta(async () => {
      throw new Error("timeout al consultar el catálogo");
    });

    // toBe (no toContain): si se invirtiera la rama `instanceof Error` y se usara
    // String(error) en su lugar, este test fallaría por el prefijo "Error: " que agrega.
    expect(resultado).toEqual({ ok: false, error: "timeout al consultar el catálogo" });
  });

  it("con un rechazo que no es instancia de Error, usa el string tal cual como mensaje (C3)", async () => {
    const resultado = await ejecutarHerramienta(() => Promise.reject("fallo de red sin detalle"));

    expect(resultado).toEqual({ ok: false, error: "fallo de red sin detalle" });
  });

  it("con un Error sin mensaje, cae a un texto genérico en vez de un string vacío sin información", async () => {
    const resultado = await ejecutarHerramienta(async () => {
      throw new Error();
    });

    expect(resultado).toEqual({ ok: false, error: "Error desconocido" });
  });

  it("con un rechazo null, no lanza y devuelve ok: false (caso borde)", async () => {
    const resultado = await ejecutarHerramienta(() => Promise.reject(null));

    expect(resultado.ok).toBe(false);
    if (!resultado.ok) {
      expect(typeof resultado.error).toBe("string");
    }
  });
});

describe("crearHerramientaVerProducto (C7)", () => {
  it("con un id del catálogo, devuelve el paquete real", async () => {
    const herramienta = crearHerramientaVerProducto(contextoDePrueba());

    const resultado = JSON.parse(await herramienta.invoke({ paqueteId: PAQUETE_DISPONIBLE }));

    expect(resultado).toEqual({ ok: true, data: expect.objectContaining({ id: PAQUETE_DISPONIBLE }) });
  });

  it("con un id que no existe, devuelve null en vez de un error (no es una falla técnica)", async () => {
    const herramienta = crearHerramientaVerProducto(contextoDePrueba());

    const resultado = JSON.parse(
      await herramienta.invoke({ paqueteId: "00000000-0000-4000-8000-000000000000" }),
    );

    expect(resultado).toEqual({ ok: true, data: null });
  });
});

describe("crearHerramientaVerCarrito (C7)", () => {
  it("usa el carrito del ContextoAgente, no uno que el modelo pueda pasar", async () => {
    const contexto = contextoDePrueba({ carrito: { items: [{ paqueteId: PAQUETE_DISPONIBLE, cantidad: 2 }] } });
    const herramienta = crearHerramientaVerCarrito(contexto);

    const resultado = JSON.parse(await herramienta.invoke({}));

    expect(resultado).toEqual({
      ok: true,
      data: [expect.objectContaining({ cantidad: 2, paquete: expect.objectContaining({ id: PAQUETE_DISPONIBLE }) })],
    });
  });
});

describe("crearHerramientaAgregarAlCarrito (C7, Regla 4)", () => {
  it("con un paquete disponible y cantidad válida, propone el efecto sin escribir nada (Regla 4)", async () => {
    const herramienta = crearHerramientaAgregarAlCarrito(contextoDePrueba());

    const resultado = JSON.parse(
      await herramienta.invoke({ paqueteId: PAQUETE_DISPONIBLE, cantidad: 3 }),
    );

    expect(resultado).toEqual({
      ok: true,
      data: { efecto: "agregar_al_carrito", paqueteId: PAQUETE_DISPONIBLE, cantidad: 3 },
    });
  });

  it("con un paquete no disponible, devuelve un error en vez de proponer el efecto", async () => {
    const herramienta = crearHerramientaAgregarAlCarrito(contextoDePrueba());

    const resultado = JSON.parse(
      await herramienta.invoke({ paqueteId: PAQUETE_NO_DISPONIBLE, cantidad: 1 }),
    );

    expect(resultado.ok).toBe(false);
  });
});

describe("crearHerramientaEstadoPedido (C7)", () => {
  it("con un id de orden real, devuelve la orden (reusa H-03, sin sesión — v3)", async () => {
    const { id } = await guardarOrdenActual({
      estado: "pendiente_contacto",
      contacto: { nombre: "Ana Pérez", email: "ana@example.com", empresa: "Acme" },
      items: [
        {
          paqueteId: PAQUETE_DISPONIBLE,
          nombre: "Sprint de diagnóstico Manufactura",
          vertical: "manufactura",
          escalon: "sprint_diagnostico",
          cantidad: 1,
          subtotal: 29,
        },
      ],
      totalOrientativo: 29,
    });
    const herramienta = crearHerramientaEstadoPedido(contextoDePrueba());

    const resultado = JSON.parse(await herramienta.invoke({ pedidoId: id }));

    expect(resultado).toEqual({ ok: true, data: expect.objectContaining({ id, estado: "pendiente_contacto" }) });
  });

  it("con un id que no existe, devuelve un mensaje claro en vez de un error técnico", async () => {
    const herramienta = crearHerramientaEstadoPedido(contextoDePrueba());

    const resultado = JSON.parse(
      await herramienta.invoke({ pedidoId: "00000000-0000-4000-8000-000000000000" }),
    );

    expect(resultado).toEqual({ ok: true, data: null });
  });
});

describe("crearHerramientaBuscarProductos (C7, C9)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("llama a la Edge Function buscar con el texto y devuelve su respuesta tal cual", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://ejemplo.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "clave-anon-de-prueba");
    const respuestaSimulada = { tipo: "resultados", items: [{ paquete: { id: PAQUETE_DISPONIBLE }, similitud: 0.9 }] };
    const fetchSimulado = vi.fn().mockResolvedValue({ ok: true, json: async () => respuestaSimulada });
    vi.stubGlobal("fetch", fetchSimulado);
    const herramienta = crearHerramientaBuscarProductos(contextoDePrueba());

    const resultado = JSON.parse(await herramienta.invoke({ texto: "necesito un diagnóstico de planta" }));

    expect(resultado).toEqual({ ok: true, data: respuestaSimulada });
    expect(fetchSimulado).toHaveBeenCalledWith(
      expect.stringContaining("/functions/v1/buscar"),
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("con un texto de menos de 3 caracteres, devuelve error sin llamar a fetch (Regla de validarConsulta)", async () => {
    const fetchSimulado = vi.fn();
    vi.stubGlobal("fetch", fetchSimulado);
    const herramienta = crearHerramientaBuscarProductos(contextoDePrueba());

    const resultado = JSON.parse(await herramienta.invoke({ texto: "a" }));

    expect(resultado.ok).toBe(false);
    expect(fetchSimulado).not.toHaveBeenCalled();
  });

  it("con un texto de más de 300 caracteres, el schema de la tool lo rechaza antes de ejecutarla (hallazgo MEDIUM de security-reviewer)", async () => {
    const fetchSimulado = vi.fn();
    vi.stubGlobal("fetch", fetchSimulado);
    const herramienta = crearHerramientaBuscarProductos(contextoDePrueba());

    await expect(herramienta.invoke({ texto: "a".repeat(301) })).rejects.toThrow();
    expect(fetchSimulado).not.toHaveBeenCalled();
  });
});
