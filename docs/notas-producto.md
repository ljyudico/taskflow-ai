# Notas de producto

## 1. ¿Qué vende tu tienda y a quién?
TaskFlow AI es un marketplace B2B de agentes de IA verticales, desplegables on-premise y con explicabilidad (XAI), enfocado en tres verticales de alto ROI: Manufactura/Automotriz, Agroindustria de Exportación y Finanzas/Fiscal.

No vendemos skills o conectores MCP sueltos (baja viabilidad como negocio directo, son fáciles de clonar). Vendemos paquetes cerrados en tres escalones:
- **Sprint de diagnóstico y piloto acotado** (precio fijo, 3-4 semanas): agente especializado en contenedor local conectado a una muestra de datos del cliente, con reporte auditable.
- **Implementación en producción "caja blanca"** (proyecto, 6-10 semanas): integración con ERP/bases de datos del cliente, capa de validación/explicabilidad, control de permisos.
- **Licencia y gobernanza continua** (recurrente, mensual/anual): uso de los módulos propietarios, monitoreo de degradación, soporte con SLA.

Compradores: directores de operaciones, CTOs o responsables de cumplimiento de empresas medianas/grandes en esos tres sectores, que deciden presupuesto a nivel dirección general (no comités regulatorios de 12 meses).

## 2. ¿Qué le molesta al cliente hoy cuando compra?
- No puede subir sus datos sensibles (telemetría de planta, expedientes fitosanitarios, información fiscal) a herramientas de IA en la nube pública por riesgo de fuga o incumplimiento normativo (CNBV, SAT, PLD, T-MEC, SENASICA).
- Las soluciones de IA genéricas son cajas negras: un auditor o comité de riesgo no puede justificar por qué el modelo aprobó, rechazó o marcó algo.
- Contratar "un sistema multi-agente a medida" desde cero es lento, caro y de alto riesgo percibido — no hay forma de probar valor antes de comprometerse a un proyecto grande.
- No sabe cuál de sus muchos cuellos de botella (mantenimiento predictivo, trazabilidad de exportación, detección de anomalías fiscales) justifica empezar.

## 3. ¿Qué tendría que resolver el asistente de ventas y soporte?
- Ayudar al visitante a identificar, según su vertical y el dolor que describe, qué escalón de la oferta le conviene empezar (normalmente el Sprint de diagnóstico).
- Responder dudas recurrentes sobre despliegue on-premise, explicabilidad, cumplimiento normativo y protección de datos sin prometer de más.
- Guiar un carrito de "paquetes" (Sprint, Implementación, Licencia) en vez de productos físicos con stock.
- Detectar cuándo la conversación requiere escalar a una persona (venta compleja B2B, negociación de licencia) en vez de resolverse solo con el catálogo.

## 4. Job To Be Done
Cuando necesito automatizar una decisión crítica de mi operación (mantenimiento, trazabilidad de exportación, evaluación de riesgo) pero no puedo exponer mis datos a la nube pública ni aceptar una caja negra que un auditor no pueda revisar, quiero un agente que corra dentro de mi propia infraestructura y explique cada decisión que toma, para cumplir mis obligaciones regulatorias y operativas sin perder el control de mis datos.

## Mecánica del modelo (cómo se conecta con los 3 escalones)
- **Open-Core como escaparate**: se liberan gratis herramientas ligeras (auditoría de agentes, trazabilidad de decisiones, validación de pipelines de datos/MLOps) para demostrar autoridad técnica ante CTOs. No son el producto que se vende; son el gancho que atrae al Sprint de diagnóstico (escalón 1).
- **MCP como fachada de la IP**: los motores diferenciadores (inferencia causal, explicabilidad/XAI, evaluadores de decisiones) nunca se exponen como código; corren en contenedor privado o API controlada. El servidor MCP es solo el conector estándar — así el escalón 2 (implementación) vende acceso al motor, no el motor mismo.
- **Producto repetible on-premise**: la entrega real es un paquete local cerrado (Docker / infraestructura del cliente) sin dependencia de APIs externas. Esto es lo que se cobra en el escalón 3 (licencia), por nodo o por volumen de uso — nunca pagos pequeños por descarga.

Implicación para el PRD: el catálogo no muestra "código" ni "skills" como producto — muestra escalones de servicio/licencia. El repositorio open-core (si se publica) vive fuera de la tienda, como canal de marketing, no como ítem comprable.

## Nota de alcance (decidida en research)
Los otros productos del SaaS (Conductor completo, DomainBootstrap, Autodata) se muestran como vitrina informativa con CTA de "solicitar demo", **sin flujo de compra**, y quedan fuera de alcance de la v1 — ver `docs/PRD.md` § Fuera de alcance. El catálogo/carrito de v1 solo vende los tres escalones (Sprint, Implementación, Licencia).
