import { z } from "zod";
import { CredencialesInvalidasError } from "@/lib/acceso/errores";

// Espejo de public.rol_miembro (supabase/migrations/20261130000000_base_multitenant.sql).
export const RolMiembro = z.enum(["duena", "admin", "vendedor", "cliente"]);
export type RolMiembro = z.infer<typeof RolMiembro>;

export const DatosLogin = z.object({
  email: z.email(),
  password: z.string().min(8),
});
export type DatosLogin = z.infer<typeof DatosLogin>;

const ROLES_ADMINISTRADORES: RolMiembro[] = ["duena", "admin"];

/** Valida solo la forma de las credenciales (C3); el rechazo por contraseña incorrecta lo decide Supabase Auth. */
export function validarCredenciales(datos: unknown): DatosLogin {
  const resultado = DatosLogin.safeParse(datos);
  if (!resultado.success) {
    throw new CredencialesInvalidasError("Revisa el correo y la contraseña: no tienen un formato válido.");
  }
  return resultado.data;
}

/** Espejo de tiene_rol(org, {duena,admin}) para decisiones de UI; RLS sigue siendo la autoridad real (C4). */
export function puedeAdministrar(rol: RolMiembro): boolean {
  return ROLES_ADMINISTRADORES.includes(rol);
}
