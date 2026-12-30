/** Isotipo oficial de AXIOMA AI (Manual de Identidad Visual, Propuesta 1 — "La Estructura
 * Fundamental"): la letra "A" abstraída en tres nodos conectados por líneas, formando un
 * tetraedro/pirámide minimalista. No se altera el orden de los puntos ni las proporciones
 * (prohibido por el manual, §6.2).
 *
 * `variante`:
 * - "oscuro": nodos con brillo cian/blanco sobre fondo oscuro (manual §3.A, la variante
 *   principal para plataformas web y entornos UI).
 * - "claro": versión sólida en azul de acento, sin brillo, para fondos claros (manual §3.D.1). */
export function IsotipoAxioma({ variante = "oscuro", className }: { variante?: "oscuro" | "claro"; className?: string }) {
  const oscuro = variante === "oscuro";
  const linea = oscuro ? "#ffffff" : "#002244";
  const nodo = oscuro ? "#ffffff" : "#0055ff";
  const halo = oscuro ? "#0055ff" : "none";

  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Isotipo de AXIOMA AI">
      {/* Líneas: ápice → nodo izquierdo, ápice → nodo derecho, izquierdo → derecho (cierra el
       * triángulo) y un trazo adicional del nodo derecho hacia abajo, como en el manual. */}
      <g fill="none" stroke={linea} strokeWidth="2" strokeLinecap="round">
        <path d="M24 8L10 34" />
        <path d="M24 8L33 28" />
        <path d="M10 34L33 28" />
        <path d="M33 28L40 40" />
      </g>
      <g fill={nodo}>
        {oscuro && (
          <>
            <circle cx="24" cy="8" r="7" fill={halo} opacity="0.35" />
            <circle cx="10" cy="34" r="7" fill={halo} opacity="0.35" />
            <circle cx="33" cy="28" r="7" fill={halo} opacity="0.35" />
          </>
        )}
        <circle cx="24" cy="8" r="3.4" />
        <circle cx="10" cy="34" r="3.4" />
        <circle cx="33" cy="28" r="3.4" />
      </g>
    </svg>
  );
}
