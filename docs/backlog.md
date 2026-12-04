# Backlog · TaskFlow AI

> Versión 1.0 · 2026-12-04 · Basado en `docs/PRD.md`

IDs fijos del curso: H-01 a H-09. H-10 a H-12 son propias del rubro. H-13 está reservado para la sesión 15 — no se usa.

---

## Épica 1 · Catálogo

### H-01 · Catálogo de paquetes de servicio
**Prioridad:** alta · **Dependencias:** ninguna

- **C1** · Given que soy un visitante en la tienda, When veo el catálogo, Then veo los tres escalones (Sprint de diagnóstico, Implementación, Licencia) agrupados por vertical (Manufactura, Agroindustria, Finanzas/Fiscal), con descripción y rango orientativo de precio.
- **C2** · Given un paquete filtrado por una vertical específica, When aplico el filtro, Then solo veo los paquetes de esa vertical.
- **C3 (error)** · Given un paquete sin disponibilidad para la vertical seleccionada, When intento verlo, Then veo un mensaje claro de "no disponible para esta vertical" y no se muestra como si estuviera disponible.

---

## Épica 2 · Carrito

### H-02 · Carrito de paquetes
**Prioridad:** alta · **Dependencias:** H-01

- **C1** · Given un paquete agregado al carrito, When reviso el carrito, Then veo el escalón, la vertical y el subtotal orientativo.
- **C2** · Given dos paquetes de escalones distintos en el carrito, When los reviso, Then veo cada uno por separado, no agrupados como si fueran el mismo.
- **C3 (error)** · Given un paquete que requiere seleccionar una vertical y no la he elegido, When intento agregarlo al carrito, Then veo un mensaje claro y el carrito no cambia.

---

## Épica 3 · Pedido

### H-03 · Pedido (solicitud) desde el carrito
**Prioridad:** alta · **Dependencias:** H-02

- **C1** · Given paquetes en el carrito, When confirmo la solicitud, Then se crea una orden con estado "pendiente de contacto comercial" y recibo confirmación.
- **C2** · Given una orden creada, When la consulto después, Then veo su estado actualizado.
- **C3 (error)** · Given un carrito vacío, When intento confirmar la solicitud, Then veo un mensaje claro y no se crea ninguna orden.

---

## Épica 4 · Acceso y organizaciones

### H-04 · Acceso, organizaciones y roles
**Prioridad:** alta · **Dependencias:** ninguna

- **C1** · Given un usuario autenticado en la organización A, When intenta ver pedidos o datos de la organización B, Then el sistema lo bloquea (RLS) y no hay fuga de datos.
- **C2** · Given un usuario con rol de "miembro" en su organización, When intenta una acción reservada a "administrador", Then el sistema la rechaza.
- **C3 (error)** · Given credenciales inválidas, When intento iniciar sesión, Then veo un mensaje de error claro y no obtengo acceso.

---

## Épica 5 · Búsqueda semántica

### H-05 · Búsqueda semántica en el catálogo
**Prioridad:** media · **Dependencias:** H-01

- **C1** · Given una consulta como "quiero automatizar mantenimiento predictivo", When busco en el catálogo, Then el sistema devuelve los paquetes relevantes por similitud semántica, no solo coincidencia exacta de texto.
- **C2** · Given una consulta en lenguaje natural sobre una vertical, When busco, Then los resultados priorizan paquetes de esa vertical.
- **C3 (error)** · Given una búsqueda sin resultados relevantes, When busco, Then veo un mensaje de "sin resultados" en vez de una lista vacía sin explicación.

---

## Épica 6 · Asistente con herramientas

### H-06 · Asistente de ventas y soporte con herramientas
**Prioridad:** alta · **Dependencias:** H-01, H-05

- **C1** · Given un visitante que describe su vertical y su dolor operativo, When conversa con el asistente, Then el asistente usa herramientas (buscar catálogo, consultar precios orientativos) y recomienda el escalón siguiendo la regla: primera interacción → Sprint de diagnóstico; cliente recurrente con piloto ya validado → Implementación; cliente con licencia vencida o próxima a vencer → Licencia y gobernanza.
- **C2** · Given una pregunta sobre cumplimiento normativo o on-premise, When el asistente responde, Then la respuesta se basa en datos del PRD/research, no en cifras inventadas.
- **C3 (error)** · Given que una herramienta del asistente falla (por ejemplo, timeout al consultar el catálogo), When el asistente la invoca, Then responde con un mensaje claro de que no pudo completar la acción, sin inventar datos.

---

## Épica 7 · Supervisor de ventas y soporte

### H-07 · Supervisor que escala a un humano
**Prioridad:** media · **Dependencias:** H-06

- **C1** · Given una conversación que requiere negociación de precio fuera de rango o licencia a medida, When el asistente detecta el caso, Then escala a un humano y lo notifica.
- **C2** · Given una escalación exitosa, When el visitante pregunta qué sigue, Then recibe un mensaje claro sobre el siguiente paso (tiempo de respuesta, canal de contacto).
- **C3 (error)** · Given que no hay humano disponible para escalar, When se intenta escalar, Then el visitante recibe un mensaje claro de siguiente paso (dejar sus datos de contacto) en vez de quedarse sin respuesta.

---

## Épica 8 · Memoria de preferencias

### H-08 · Memoria de preferencias del cliente
**Prioridad:** media · **Dependencias:** H-04, H-06

- **C1** · Given un cliente recurrente que ya indicó su vertical, When vuelve a conversar con el asistente, Then el asistente recuerda su vertical y preferencias sin que tenga que repetirlas.
- **C2** · Given una preferencia actualizada por el cliente, When la cambia, Then el asistente usa la preferencia nueva en la siguiente conversación.
- **C3 (error)** · Given que el cliente pide borrar sus preferencias guardadas, When lo solicita, Then el sistema las elimina y confirma el borrado.
- **C4 (error, aislamiento)** · Given un usuario autenticado en la organización B, When el asistente consulta memoria de preferencias, Then no puede leer ni usar las preferencias guardadas por la organización A.

---

## Épica 9 · Aprobación humana del pedido

### H-09 · Aprobación humana de órdenes de alto valor
**Prioridad:** alta · **Dependencias:** H-03

- **C1** · Given una solicitud de orden del escalón Licencia (alto valor), When se confirma desde el carrito, Then la orden queda en estado "pendiente de aprobación humana" antes de considerarse cerrada.
- **C2** · Given una orden aprobada por un humano, When se consulta su estado, Then aparece como "aprobada" con la fecha de aprobación.
- **C3 (error)** · Given una orden rechazada por el aprobador, When se rechaza, Then el cliente recibe notificación clara del estado y, si aplica, el motivo.

---

## Épica 10 · Historias propias del rubro

### H-10 · Diagnóstico de causa raíz en línea de producción (Manufactura)
**Prioridad:** media · **Dependencias:** H-06

- **C1** · Given telemetría de una línea de producción con una anomalía, When el agente la analiza, Then entrega un diagnóstico de causa raíz (cadena causal, no solo correlación) y referencia los datos que usó.
- **C2** · Given un diagnóstico entregado, When el responsable de planta lo revisa, Then puede ver qué sensores/datos originaron esa conclusión.
- **C3 (error)** · Given telemetría incompleta o corrupta, When el agente intenta diagnosticar, Then responde que no puede emitir un diagnóstico confiable y señala qué datos faltan, en vez de inventar una causa.

### H-11 · Validación de expediente de exportación (Agroindustria)
**Prioridad:** media · **Dependencias:** H-06

- **C1** · Given un expediente de exportación (lote, certificado fitosanitario, destino), When el agente lo valida contra las reglas del destino (T-MEC, FDA, SENASICA), Then indica si el expediente está completo o qué falta.
- **C2** · Given un expediente completo y válido, When se valida, Then el agente lo marca como apto para exportación.
- **C3 (error)** · Given un expediente con un certificado fitosanitario vencido, When se valida, Then el sistema lo marca como no apto, explica el motivo (certificado vencido) y bloquea su aprobación automática.

### H-12 · Detección de anomalías en conciliación fiscal (Finanzas/Fiscal)
**Prioridad:** media · **Dependencias:** H-06

- **C1** · Given un lote de movimientos a conciliar (banco, SAT, libro contable), When el agente lo analiza, Then señala cada movimiento anómalo (descuadre, duplicado, fuera de patrón) con la regla o umbral que lo marcó como anómalo.
- **C2** · Given un lote sin anomalías, When el agente lo analiza, Then confirma la conciliación como correcta y no genera alertas falsas.
- **C3 (error)** · Given un movimiento marcado como anómalo por error (falso positivo reportado por el analista), When se descarta la alerta, Then el sistema registra la corrección y no debe repetirla para el mismo patrón en la siguiente conciliación.
