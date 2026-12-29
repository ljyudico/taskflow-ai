import { describe, expect, it } from "vitest";
import { auditarMigracion } from "../../lib/guardarrailes/rls-obligatorio";

describe("auditarMigracion", () => {
  it("no viola cuando toda tabla creada tiene RLS habilitado en el mismo archivo", () => {
    const sql = `
      create table public.paquetes (id uuid primary key);
      alter table public.paquetes enable row level security;
    `;

    expect(auditarMigracion(sql)).toEqual({ ok: true, tablasSinRls: [] });
  });

  it("viola cuando una tabla se crea sin habilitar RLS", () => {
    const sql = `create table public.ordenes (id uuid primary key);`;

    const resultado = auditarMigracion(sql);
    expect(resultado.ok).toBe(false);
    expect(resultado.tablasSinRls).toEqual(["public.ordenes"]);
  });

  it("reconoce 'create table if not exists'", () => {
    const sql = `create table if not exists public.miembros (id uuid primary key);`;

    expect(auditarMigracion(sql).tablasSinRls).toEqual(["public.miembros"]);
  });

  it("detecta solo la tabla que falta cuando hay varias en el mismo archivo", () => {
    const sql = `
      create table public.a (id uuid primary key);
      create table public.b (id uuid primary key);
      alter table public.a enable row level security;
    `;

    expect(auditarMigracion(sql).tablasSinRls).toEqual(["public.b"]);
  });

  it("no viola un archivo sin ningún create table (ej. solo una función SQL)", () => {
    const sql = `create or replace function public.es_miembro() returns boolean as $$ select true $$ language sql;`;

    expect(auditarMigracion(sql)).toEqual({ ok: true, tablasSinRls: [] });
  });

  it("es insensible a mayúsculas/minúsculas", () => {
    const sql = `CREATE TABLE public.X (id uuid); ALTER TABLE public.x ENABLE ROW LEVEL SECURITY;`;

    expect(auditarMigracion(sql).ok).toBe(true);
  });

  it("detecta identificadores entrecomillados (bypass encontrado por security-reviewer: antes no se registraban en absoluto)", () => {
    const sinRls = auditarMigracion(`create table "Pedidos" (id uuid primary key);`);
    expect(sinRls.ok).toBe(false);
    expect(sinRls.tablasSinRls).toEqual(['"Pedidos"']);

    const conRls = auditarMigracion(`
      create table "Pedidos" (id uuid primary key);
      alter table "Pedidos" enable row level security;
    `);
    expect(conRls.ok).toBe(true);
  });

  it("detecta identificadores entrecomillados con esquema (public.\"Pedidos\")", () => {
    const resultado = auditarMigracion(`create table public."Pedidos" (id uuid primary key);`);
    expect(resultado.ok).toBe(false);
    expect(resultado.tablasSinRls).toEqual(['public."Pedidos"']);
  });

  it("reconoce 'alter table ONLY esquema.tabla enable ...' (modismo de pg_dump, /code-review hallazgo important)", () => {
    const sql = `
      create table public.pedidos (id uuid primary key);
      alter table only public.pedidos enable row level security;
    `;

    expect(auditarMigracion(sql)).toEqual({ ok: true, tablasSinRls: [] });
  });

  it("ignora 'create table' dentro de comentarios SQL (/code-review hallazgo nit)", () => {
    const sql = `
      -- create table public.vieja (id uuid primary key);
      /* alguna referencia histórica:
         create table public.otra_vieja (id uuid primary key);
      */
      create table public.real (id uuid primary key);
      alter table public.real enable row level security;
    `;

    expect(auditarMigracion(sql)).toEqual({ ok: true, tablasSinRls: [] });
  });
});
