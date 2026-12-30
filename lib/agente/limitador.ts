// Límite de tasa por conversación para /api/chat (hallazgo HIGH de security-reviewer): el
// endpoint es anónimo y cada request dispara costo real (LLM + embeddings), sin esto un
// visitante podía generar costo sin tope ("unbounded consumption"). En memoria del proceso:
// suficiente para una sola instancia; en un despliegue multi-instancia necesitaría un store
// compartido (Redis/Supabase) — documentado como límite conocido, no se agrega acá (fuera
// de alcance de esta historia).
const VENTANA_MS = 60_000;
const MAX_POR_VENTANA = 10;

const historico = new Map<string, number[]>();

/** true si `clave` ya hizo más de MAX_POR_VENTANA peticiones en el último minuto. */
export function excedeLimite(clave: string, ahora: number = Date.now()): boolean {
  const marcas = (historico.get(clave) ?? []).filter((t) => ahora - t < VENTANA_MS);
  marcas.push(ahora);
  historico.set(clave, marcas);
  return marcas.length > MAX_POR_VENTANA;
}
