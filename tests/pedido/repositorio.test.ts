import { describe, expect, it } from "vitest";
import { guardarOrden, obtenerOrden } from "@/lib/pedido/repositorio";

// Dobles de prueba mínimos: cada uno implementa solo la cadena exacta de llamadas que
// el repositorio hace para esa tabla (insert().select().single() / select().eq()...),
// no una reimplementación genérica del cliente de Supabase.

function ordenDePrueba() {
  return {
    estado: "pendiente_contacto" as const,
    contacto: { nombre: "Ana Pérez", email: "ana@empresa.com", empresa: "Empresa SA" },
    items: [
      {
        paqueteId: "11111111-1111-4111-8111-111111111111",
        nombre: "Sprint de diagnóstico Manufactura",
        vertical: "manufactura" as const,
        escalon: "sprint_diagnostico" as const,
        cantidad: 2,
        subtotal: 200,
      },
    ],
    totalOrientativo: 200,
  };
}

describe("guardarOrden", () => {
  it("inserta la orden y sus items, y devuelve id + creadoEn", async () => {
    const payloadsInsertados: { tabla: string; payload: unknown }[] = [];

    const cliente = {
      from(tabla: string) {
        if (tabla === "ordenes") {
          return {
            insert(payload: unknown) {
              payloadsInsertados.push({ tabla, payload });
              return {
                select: () => ({
                  single: () =>
                    Promise.resolve({
                      data: { id: "d0000000-0000-4000-8000-000000000001", creado_en: "2026-12-29T00:00:00.000Z" },
                      error: null,
                    }),
                }),
              };
            },
          };
        }
        if (tabla === "orden_items") {
          return {
            insert(payload: unknown) {
              payloadsInsertados.push({ tabla, payload });
              return Promise.resolve({ error: null });
            },
          };
        }
        throw new Error(`tabla inesperada en la prueba: ${tabla}`);
      },
    } as never;

    const resultado = await guardarOrden(cliente, ordenDePrueba());

    expect(resultado).toEqual({ id: "d0000000-0000-4000-8000-000000000001", creadoEn: "2026-12-29T00:00:00.000Z" });
    expect(payloadsInsertados[0]).toEqual({
      tabla: "ordenes",
      payload: {
        estado: "pendiente_contacto",
        contacto_nombre: "Ana Pérez",
        contacto_email: "ana@empresa.com",
        contacto_empresa: "Empresa SA",
        total_orientativo: 200,
      },
    });
    expect(payloadsInsertados[1]).toEqual({
      tabla: "orden_items",
      payload: [
        {
          orden_id: "d0000000-0000-4000-8000-000000000001",
          paquete_id: "11111111-1111-4111-8111-111111111111",
          nombre: "Sprint de diagnóstico Manufactura",
          vertical: "manufactura",
          escalon: "sprint_diagnostico",
          cantidad: 2,
          subtotal: 200,
        },
      ],
    });
  });

  it("lanza un error claro si falla el insert de la orden", async () => {
    const cliente = {
      from() {
        return {
          insert: () => ({
            select: () => ({
              single: () => Promise.resolve({ data: null, error: { message: "violación de check" } }),
            }),
          }),
        };
      },
    } as never;

    await expect(guardarOrden(cliente, ordenDePrueba())).rejects.toThrow("No se pudo crear la orden");
    await expect(guardarOrden(cliente, ordenDePrueba())).rejects.not.toThrow(/violación de check/);
  });

  it("lanza un error claro si falla el insert de los items (la orden ya quedó creada)", async () => {
    const cliente = {
      from(tabla: string) {
        if (tabla === "ordenes") {
          return {
            insert: () => ({
              select: () => ({
                single: () =>
                  Promise.resolve({
                    data: { id: "d0000000-0000-4000-8000-000000000001", creado_en: "2026-12-29T00:00:00.000Z" },
                    error: null,
                  }),
              }),
            }),
          };
        }
        return { insert: () => Promise.resolve({ error: { message: "paquete_id no existe" } }) };
      },
    } as never;

    await expect(guardarOrden(cliente, ordenDePrueba())).rejects.toThrow("No se pudieron crear los items de la orden");
    await expect(guardarOrden(cliente, ordenDePrueba())).rejects.not.toThrow(/paquete_id no existe/);
  });
});

describe("obtenerOrden", () => {
  function clienteConOrden(filaOrden: Record<string, unknown> | null, filasItems: Record<string, unknown>[] = []) {
    return {
      from(tabla: string) {
        if (tabla === "ordenes") {
          return {
            select: () => ({
              eq: () => ({
                maybeSingle: () => Promise.resolve({ data: filaOrden, error: null }),
              }),
            }),
          };
        }
        return {
          select: () => ({
            eq: () => Promise.resolve({ data: filasItems, error: null }),
          }),
        };
      },
    } as never;
  }

  it("devuelve la orden con sus items mapeados a camelCase", async () => {
    const cliente = clienteConOrden(
      {
        id: "d0000000-0000-4000-8000-000000000001",
        estado: "pendiente_contacto",
        contacto_nombre: "Ana Pérez",
        contacto_email: "ana@empresa.com",
        contacto_empresa: "Empresa SA",
        total_orientativo: "200.00",
        creado_en: "2026-12-29T00:00:00.000Z",
      },
      [
        {
          paquete_id: "11111111-1111-4111-8111-111111111111",
          nombre: "Sprint de diagnóstico Manufactura",
          vertical: "manufactura",
          escalon: "sprint_diagnostico",
          cantidad: 2,
          subtotal: "200.00",
        },
      ],
    );

    const orden = await obtenerOrden(cliente, "d0000000-0000-4000-8000-000000000001");

    expect(orden).toEqual({
      id: "d0000000-0000-4000-8000-000000000001",
      estado: "pendiente_contacto",
      contacto: { nombre: "Ana Pérez", email: "ana@empresa.com", empresa: "Empresa SA" },
      items: [
        {
          paqueteId: "11111111-1111-4111-8111-111111111111",
          nombre: "Sprint de diagnóstico Manufactura",
          vertical: "manufactura",
          escalon: "sprint_diagnostico",
          cantidad: 2,
          subtotal: 200,
        },
      ],
      totalOrientativo: 200,
      creadoEn: "2026-12-29T00:00:00.000Z",
    });
  });

  it("devuelve null si no existe ninguna orden con ese id, sin lanzar", async () => {
    const orden = await obtenerOrden(clienteConOrden(null), "00000000-0000-0000-0000-000000000000");
    expect(orden).toBeNull();
  });

  it("lanza un error claro si falla la lectura de la orden", async () => {
    const cliente = {
      from() {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: () => Promise.resolve({ data: null, error: { message: "timeout de conexión" } }),
            }),
          }),
        };
      },
    } as never;

    await expect(obtenerOrden(cliente, "d0000000-0000-4000-8000-000000000001")).rejects.toThrow("No se pudo leer la orden");
    await expect(obtenerOrden(cliente, "d0000000-0000-4000-8000-000000000001")).rejects.not.toThrow(/timeout de conexión/);
  });

  it("devuelve null (no lanza) si el id no tiene forma de UUID, sin llegar a consultar Postgres (security-reviewer, MEDIUM: evita filtrar el error de Postgres por un id con formato inválido)", async () => {
    const orden = await obtenerOrden(clienteConOrden(null), "no-es-un-uuid");
    expect(orden).toBeNull();
  });
});
