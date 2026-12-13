# H-04 · Acceso, organizaciones y roles — flujo y funciones

> Borrador en lenguaje sencillo basado en `docs/backlog.md` y en la base multi-tenant que ya existe en `supabase/migrations/20261130000000_base_multitenant.sql` y `lib/supabase/` (pendiente de redactar `specs/H-04.md` y la capa de sesión en `lib/`). No es código, es la explicación de cómo se conecta.

## Diagrama de flujo

Este diagrama muestra solo el **orden en que se llaman las funciones** y qué le pasa cada una a la siguiente. Las ramas de negocio (rechazo de credenciales inválidas, bloqueo entre organizaciones por RLS, permisos por rol) se detallarán en `specs/H-04.md` — no se repiten aquí.

```mermaid
flowchart LR
  CR[Credenciales del usuario] --> IS["iniciarSesion (propuesta)"]
  IS --> CL["crearClienteServidor / crearClienteNavegador"]
  CL --> EM["es_miembro (RLS)"]
  EM --> DT[Datos visibles solo de su organización]
  CL --> TR["tiene_rol (RLS)"]
  TR --> AC[Acción administrativa permitida o rechazada]
  CL --> CO["crear_organizacion (BD)"]
  CO --> NO[Organización nueva con rol dueña]
```

Para el detalle de los criterios, ver H-04 en `docs/backlog.md` (y `specs/H-04.md` cuando se redacte).

## Qué recibe y qué devuelve cada función

| Función | Qué recibe | Qué devuelve | Errores que puede dar |
|---|---|---|---|
| **iniciarSesion** (propuesta: `lib/acceso/sesion.ts`) | Las credenciales del usuario (correo y contraseña). | La sesión autenticada del usuario lista para usar en las consultas con Supabase. | Error de "credenciales inválidas" si el correo o la contraseña no coinciden: muestra un mensaje claro y no otorga acceso. |
| **crearClienteServidor / crearClienteNavegador** (`lib/supabase/servidor.ts`, `lib/supabase/navegador.ts`) | Las variables públicas de conexión de Supabase (y las cookies de sesión en el servidor). | Un cliente de Supabase que ejecuta todas las consultas bajo la sesión actual y siempre respeta RLS. | Error de configuración si faltan las variables `NEXT_PUBLIC_SUPABASE_URL` o `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. |
| **es_miembro** (`supabase/migrations/20261130000000_base_multitenant.sql`) | El identificador de una organización (toma automáticamente al usuario de la sesión activa). | Verdadero si el usuario pertenece a esa organización; falso si no pertenece. Las políticas RLS la usan para ocultar datos de otras organizaciones. | Ninguno para usuarios autenticados: devuelve falso y RLS bloquea la lectura sin fuga de datos. Un visitante sin sesión no tiene permiso para ejecutarla. |
| **tiene_rol** (`supabase/migrations/20261130000000_base_multitenant.sql`) | El identificador de una organización y la lista de roles permitidos para la acción (por ejemplo `duena`, `admin`). | Verdadero si el usuario tiene alguno de esos roles en la organización; falso en caso contrario. | Ninguno en operación normal: si el usuario tiene un rol sin privilegios (por ejemplo miembro/cliente), devuelve falso y RLS rechaza la acción administrativa. |
| **crear_organizacion** (`supabase/migrations/20261130000000_base_multitenant.sql`) | El nombre y el slug de la nueva organización, usando la sesión activa. | El identificador de la organización creada, dejando al usuario automáticamente registrado con rol `duena`. | Error "Necesitas iniciar sesión" si no hay usuario autenticado. Error de validación o duplicado si el nombre o el slug no cumplen el formato o el slug ya existe. |
