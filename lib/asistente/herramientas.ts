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
