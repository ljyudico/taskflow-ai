---
name: nueva-historia-completa
description: Convierte una historia de docs/backlog.md (o un ticket pegado) en una spec specs/H-XX.md considerando las historias y contratos ya registrados en specs/. No escribe código.
---

# /nueva-historia-completa

Recibes: `$ARGUMENTS` — normalmente un ID de historia (`H-01`, `H-02`...); también puede venir un ticket pegado completo.

1. Resuelve el ticket de origen:
   - Si `$ARGUMENTS` es un ID `H-XX` (o lo contiene), busca esa sección en `docs/backlog.md` (encabezado `### H-XX · ...`) y usa su título, prioridad, dependencias y criterios ya redactados ahí como fuente del ticket. Si no existe ese ID en el backlog, dilo y pide confirmación antes de seguir.
   - Si no hay match de ID, trata `$ARGUMENTS` como el ticket completo (comportamiento anterior).
2. Lee `CLAUDE.md` y los archivos de `specs/` para respetar el formato y el número siguiente (`H-01`, `H-02`...). El número de la spec (`H-XX`) debe coincidir con el ID de `docs/backlog.md`, no renumerarse aparte.
3. Busca specs relacionadas: extrae del ticket (o de la sección del backlog) las entidades/dominio mencionados (ej. "tareas", "usuarios") y haz `grep` de esas palabras clave sobre `specs/*.md`. Lee también las specs correspondientes a las **Dependencias** listadas en `docs/backlog.md` para esa historia. Lee solo las specs que coincidan (no todas) para:
   - Reusar contratos de datos ya definidos para esas entidades (mismos campos/tipos, evitar contradicciones).
   - Reusar reglas de negocio ya establecidas para ese dominio.
   - Detectar si el ticket depende de o modifica una historia existente (referenciarla en **Contexto**).
4. Crea `specs/H-XX.md` con estas secciones:
   - **Contexto**: qué problema resuelve, para quién, y de qué specs previas depende (si aplica); cita las dependencias tal como las declara `docs/backlog.md`.
   - **Reglas**: restricciones del negocio y de `CLAUDE.md` que aplican.
   - **Contrato de datos**: campos, tipos y validaciones (qué entra y qué sale); reutiliza los de specs relacionadas cuando existan.
   - **Diagrama**: un diagrama Mermaid (bloque ```mermaid```) que muestre el mecanismo central de la historia, no una lista de cajas sueltas:
     - Flujo con decisiones de negocio (ej. distintos estados/roles) → `flowchart`.
     - Interacción entre componentes/servicios en el tiempo (ej. llamada a Supabase, a un agente) → `sequenceDiagram`.
     - Cambio de esquema con relaciones entre tablas → `erDiagram`.
     - Etiqueta las flechas/transiciones con la acción o condición real (no "relacionado con"); usa los mismos nombres de campos/entidades del Contrato de datos y Reglas para que el diagrama sea consistente con el resto del spec.
     - Sintaxis: dentro de `["..."]` nunca uses comillas dobles escapadas (`\"`); si el texto necesita comillas, usa comillas simples (`'...'`). Verifica mentalmente que cada nodo abre y cierra el mismo tipo de corchete antes de darlo por bueno.
   - **Criterios de aceptación**: al menos tres en formato Given / When / Then; si `docs/backlog.md` ya trae criterios para esa historia, se parte de esos (se pueden ampliar, no contradecir).
5. No escribas código, no crees migraciones, no toques `app/`.
6. Termina mostrando la spec y preguntando si se aprueba.
