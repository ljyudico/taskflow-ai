# Bitácora IA

## 2026-12-04 · Lab 2 · Revisión adversarial del backlog

Se pidió una crítica adversarial (criterio del subagente `revisor-adversarial` del kit) sobre dos historias del backlog, antes de la entrega.

### Crítica 1 — H-06 (Asistente con herramientas)
**Crítica:** el criterio original decía que el asistente debía recomendar "el escalón adecuado". Es un criterio vago: no define qué hace que una recomendación sea adecuada, así que no hay forma objetiva de escribir una prueba contra él.

**Decisión:** aceptada. Se reemplazó C1 por una regla explícita y verificable (primera interacción → Sprint; piloto ya validado → Implementación; licencia por vencer → Licencia y gobernanza).

### Crítica 2 — H-08 (Memoria de preferencias)
**Crítica:** la historia no tenía ningún criterio de aislamiento multi-tenant. Nada impedía (ni probaba) que las preferencias guardadas de una organización se filtraran a un usuario de otra organización, el mismo riesgo que H-04 sí cubre para datos de pedidos.

**Decisión:** aceptada. Se agregó el criterio C4 (error, aislamiento): un usuario de la organización B no puede leer ni usar las preferencias guardadas por la organización A.

### Nota
No se descartó ninguna de las dos críticas: ambas señalaban huecos reales (una vaguedad no verificable y un caso de fuga de datos entre tenants sin cubrir), no falsos positivos.
