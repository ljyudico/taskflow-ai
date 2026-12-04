# Research

<!-- S2: resultado del deep research con Claude. Cada dato con su fuente (enlace y fecha).
     Lo que no tenga fuente no entra al PRD. -->

| Tema | Hallazgo | Fuente | Fecha |
|---|---|---|---|
| Mercado Open-Core (AgentOps/LLMOps) | CTOs y líderes de datos adoptan primero herramientas open-source en pruebas y compran licencia empresarial cuando necesitan RBAC, auditoría legal y despliegue propio. | Patrón observado en Langfuse, Arize Phoenix, Confident AI y Great Expectations (ver filas siguientes) | por validar (consulta 2026-12-04) |
| Referente Open-Core | Langfuse: núcleo de trazabilidad/evaluación de LLMs bajo licencia MIT; monetiza Cloud y Enterprise Self-Hosted. | https://langfuse.com · https://github.com/langfuse/langfuse | consulta 2026-12-04 |
| Referente Open-Core | Arize Phoenix: trazabilidad/evaluación de agentes open-source como embudo hacia la plataforma comercial Arize AX. | https://phoenix.arize.com · https://arize.com | consulta 2026-12-04 |
| Referente Open-Core | Confident AI / DeepEval: framework open-source de pruebas unitarias para LLMs; monetiza dashboards colaborativos, seguridad y despliegues privados. | https://confident-ai.com · https://github.com/confident-ai/deepeval | consulta 2026-12-04 |
| Referente Open-Core | Great Expectations: validación de pipelines de datos; GX Core gratuito, GX Cloud/Enterprise de pago. | https://greatexpectations.io | consulta 2026-12-04 |
| Precio Open-Core | Núcleo open-source: $0 (MIT/Apache 2.0). | Patrón del segmento (Langfuse, Arize Phoenix, DeepEval, Great Expectations) | por validar — cifra de mercado, no una cita oficial puntual |
| Precio Open-Core | Plan Team/Pro Cloud: ~$50–$300 USD/mes base + cobro por volumen de trazas/evaluaciones. | Patrón del segmento | por validar |
| Precio Open-Core | Licencia Enterprise/On-Premise: ~$15,000–$60,000+ USD/año (SSO, retención de datos, SLA, soporte). | Patrón del segmento | por validar |
| Mercado MCP-fachada (motores propietarios) | Empresas adoptan agentes autónomos pero los LLM fallan en razonamiento causal, optimización matemática y explicabilidad auditable; crece la demanda de motores especializados invocables como herramienta sin exponer el algoritmo. | Síntesis del research (sin cita puntual) | por validar |
| Referente MCP-fachada | causaLens: IA causal para decisión empresarial (DecisionOS); el valor está en el motor propietario, no en la interfaz. | https://causalens.com | consulta 2026-12-04 |
| Referente MCP-fachada | Fiddler AI: explicabilidad (XAI), monitoreo y seguridad de modelos en entornos regulados. | https://www.fiddler.ai | consulta 2026-12-04 |
| Referente MCP-fachada | Composio y E2B: exponen ejecución compleja (sandboxes/SDK) detrás de un conector estándar, cobrando por uso o licencia corporativa. | https://composio.dev · https://e2b.dev | consulta 2026-12-04 |
| Referente MCP-fachada | Palantir AIP: motores analíticos cerrados conectados a agentes corporativos bajo licencias de alto valor. | https://www.palantir.com/platforms/aip/ | consulta 2026-12-04 |
| Precio MCP-fachada | Licencia empresarial por nodo/contenedor: ~$30,000–$150,000+ USD/año en finanzas, logística, energía o salud, según impacto económico de la decisión automatizada. | Patrón del segmento (causaLens, Fiddler AI, Palantir AIP) | por validar |
| Mercado On-Premise | Sectores regulados (banca, manufactura, salud, legal, gobierno) en LATAM/EE. UU./Europa bloquean MCP comunitario y APIs públicas por LFPDPPP/GDPR/HIPAA/SOC2; buscan soluciones llave en mano air-gapped o en VPC privada. | Síntesis del research (sin cita puntual) | por validar |
| Referente On-Premise | Zylon (antes PrivateGPT): evolucionó de proyecto open-source a despliegues privados de IA generativa llave en mano. | https://www.zylon.ai | consulta 2026-12-04 |
| Referente On-Premise | AnythingLLM (Mintplex Labs): enfoque local-first con soporte nativo de MCP y despliegue vía Docker; monetiza soporte y despliegues empresariales. | https://anythingllm.com | consulta 2026-12-04 |
| Referente On-Premise | Cohere (Private Deployment): despliegues privados de modelos para clientes que no pueden salir de su nube/centro de datos. | https://cohere.com | consulta 2026-12-04 |
| Precio On-Premise | Tarifa de implementación (setup, pago único): ~$8,000–$35,000 USD por configurar el entorno Docker/on-premise y conectar MCP a ERPs/bases del cliente. | Patrón del segmento | por validar |
| Precio On-Premise | Licencia anual + soporte (retainer): ~$12,000–$48,000 USD/año (~$1,000–$4,000 USD/mes). | Patrón del segmento | por validar |
| Comparativa de modelos | Ticket promedio (ACV) estimado: Open-Core $15k–$60k · MCP-fachada $30k–$150k+ · On-Premise $20k–$80k (setup + licencia). Tiempo a primer ingreso: On-Premise el más rápido (1–3 meses), Open-Core el más lento (6–12 meses). | Síntesis propia del research de mercado | por validar |
| Recomendación de secuencia | Para una empresa en crecimiento: empezar por On-Premise (flujo de caja inmediato, entender dolores reales) → empaquetar partes no sensibles como Open-Core (leads cualificados) → monetizar motores complejos vía MCP-fachada. | Síntesis propia del research de mercado | por validar |
| Verticales objetivo (ciclo de venta) | Manufactura/Agroindustria y Despachos Fiscales/Financieros tienen ciclos de venta más rápidos que Salud o Banca tradicional: el dolor operativo es inmediato y el presupuesto depende de dirección general, no de comités regulatorios de 12 meses. | Conversación previa con Gemini (research de verticales B2B), ver `docs/notas-producto.md` | por validar — sin cita pública puntual |
