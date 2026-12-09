import type { CredencialesLogin } from "../entities/CredencialesLogin";

export interface ErroresLogin {
  usuarioCorreo?: string;
  contrasena?: string;
}

/**
 * Valida las credenciales de inicio de sesión en el cliente antes de llamar a la API.
 * Función pura independiente de React y de la red.
 */
export function validarLogin(credenciales: CredencialesLogin): ErroresLogin {
  const errores: ErroresLogin = {};

  const usuarioCorreo = credenciales.usuarioCorreo.trim();
  if (!usuarioCorreo) {
    errores.usuarioCorreo = "Debe ingresar su usuario o correo electrónico.";
  }

  if (!credenciales.contrasena) {
    errores.contrasena = "La contraseña es obligatoria.";
  }

  return errores;
}

export function hayErroresLogin(errores: ErroresLogin): boolean {
  return Boolean(errores.usuarioCorreo || errores.contrasena);
}
