# PRD · TaskFlow AI · Marketplace de agentes verticales on-premise

> Versión 1.0 · 2026-12-04

## Historial de cambios
| Versión | Fecha | Cambio |
|---|---|---|
| 1.0 | 2026-12-04 | Versión inicial, redactada a partir de `docs/notas-producto.md` y `docs/research.md` |

## 1. Problema
Las empresas de Manufactura/Automotriz, Agroindustria de Exportación y Finanzas/Fiscal necesitan automatizar decisiones operativas críticas (mantenimiento, trazabilidad de exportación, evaluación de riesgo), pero no pueden exponer sus datos sensibles a la nube pública por regulación o riesgo de fuga, ni aceptar modelos "caja negra" que un auditor no pueda justificar. Contratar un sistema de IA a medida desde cero es lento, caro y de alto riesgo percibido, sin forma de validar el valor antes de comprometer presupuesto grande.

## 2. Usuarios y trabajos por hacer (JTBD)
**Usuario comprador:** director de operaciones, CTO o responsable de cumplimiento de una empresa mediana/grande en una de las tres verticales objetivo, con poder de decisión a nivel dirección general (no comité regulatorio de 12 meses).

**JTBD:** Cuando necesito automatizar una decisión crítica de mi operación pero no puedo exponer mis datos a la nube pública ni aceptar una caja negra que un auditor no pueda revisar, quiero un agente que corra dentro de mi propia infraestructura y explique cada decisión que toma, para cumplir mis obligaciones regulatorias y operativas sin perder el control de mis datos.

## 3. Alcance
- Catálogo de paquetes de servicio organizados por vertical (Manufactura, Agroindustria de Exportación, Finanzas/Fiscal) y por escalón: Sprint de diagnóstico, Implementación "caja blanca", Licencia y gobernanza continua.
- Carrito que permite agregar uno o más paquetes/escalones (no es stock físico, pero reutiliza el mecanismo de carrito del curso).
- Flujo de pedido: confirmar el carrito genera una solicitud/orden de seguimiento comercial, no un cobro inmediato con tarjeta.
- Autenticación, organizaciones y roles multi-tenant: cada organización registrada es una empresa cliente potencial.
- Búsqueda semántica sobre el catálogo de paquetes (el visitante describe su dolor, no busca por nombre exacto).
- Asistente de ventas y soporte con herramientas: identifica vertical y dolor, recomienda escalón, responde dudas de on-premise/explicabilidad/cumplimiento.
- Supervisor que escala a una persona humana cuando la conversación requiere negociación compleja (precio fuera de rango, licencia a medida).
- Memoria de preferencias del cliente recurrente (vertical, escalón de interés).
- Aprobación humana antes de cerrar una orden de alto valor (escalón Licencia).

## 4. Fuera de alcance
- Vitrina de otros productos del SaaS de la empresa (orquestador completo, generación de datasets, auditoría de pipelines) sin flujo de compra: en v1 no se implementa ni como CTA de demo.
- Pagos con tarjeta en línea / self-checkout: por el ticket alto de este negocio, el cierre es por venta asistida, no por cobro automático.
- Publicación de un repositorio open-core público: vive fuera de la tienda como canal de marketing, no es parte del producto TaskFlow AI.
- Envíos o logística física (no aplica, es un servicio).
- App móvil nativa.
- Integraciones reales con ERPs o sistemas del cliente (se simulan/mockean para efectos del curso).

## 5. Métricas de éxito
- Porcentaje de visitantes que inician conversación con el asistente y terminan agregando un paquete al carrito.
- Porcentaje de solicitudes de orden que completan el checkout (confirmación de la solicitud).
- Cero incidentes de acceso cruzado entre organizaciones en las pruebas de RLS.
- Tiempo de primera respuesta del asistente (ver requisitos no funcionales).

## 6. Requisitos no funcionales (medibles)
| Requisito | Métrica | Umbral |
|---|---|---|
| Rendimiento del chat | Primer token, P95 | < 2 s |
| Rendimiento del catálogo | Tiempo de respuesta de carga, P95 | < 2 s |
| Aislamiento multi-tenant | Prueba de acceso cruzado entre organizaciones | 0 fugas, prueba en verde |
| Disponibilidad | Uptime mensual objetivo del curso | ≥ 99 % |
| Fiabilidad del asistente (requisito convertido, ver nota) | % de respuestas sobre precio o cumplimiento que citan una fuente del catálogo/research | 100 %, 0 % de cifras inventadas en pruebas de regresión del prompt |

> **Nota (reto individual):** el requisito original decía «el asistente debe ser confiable y recomendar bien». Es vago: nadie puede comprobar «confiable». Se convirtió al requisito medible de la fila anterior — el asistente nunca menciona una cifra de precio que no esté marcada como rango orientativo en el catálogo, verificable con pruebas de regresión del prompt.

## 7. Riesgos y supuestos
- **Riesgo:** `docs/research.md` (actualizado con fuentes verificadas) muestra que ningún referente directo de "producto on-premise" publica una tarifa fija de implementación o licencia — todos cotizan a medida tras una llamada de ventas. La única cifra enterprise dura encontrada es causaLens (£240,000/año, listado de gobierno del Reino Unido), que no es comparable 1:1 con nuestro ticket. Por eso el catálogo de v1 no muestra precios fijos para los escalones Implementación y Licencia: usa el texto "cotización según alcance" y solo el escalón Sprint de diagnóstico puede llevar precio fijo (es el único donde el research sí encontró precios de lista públicos, en el segmento Open-Core: $29–$2,000 USD/mes según proveedor).
- **Riesgo:** vender paquetes de servicio (no productos físicos) en un modelo de catálogo/carrito pensado para e-commerce puede requerir adaptar la semántica de "stock" (se interpreta como disponibilidad del escalón, no inventario numérico).
- **Supuesto:** el curso trata cada "paquete" como si fuera un producto del catálogo a efectos de las historias H-01/H-02/H-03, aunque el negocio real sea servicios profesionales.
- **Supuesto:** las tres verticales (Manufactura, Agroindustria, Finanzas/Fiscal) son fijas para todo el curso; no se agregan ni quitan verticales sin actualizar este PRD.

## 8. Fuentes del research
Ver `docs/research.md`. Los datos de mercado y de referentes de la competencia citados en este documento provienen de ahí; ningún número de este PRD fue inventado fuera de esa fuente.
