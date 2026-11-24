import type { CredencialesLogin, ErroresLogin } from "../entities/Login";

export function validarLogin(datos: CredencialesLogin): ErroresLogin {
  const errores: ErroresLogin = {};

  if (!datos.identificador.trim()) {
    errores.identificador =
      "Ingrese su correo electrónico o nombre de usuario.";
  }

  if (!datos.contrasena) {
    errores.contrasena = "Ingrese su contraseña.";
  }

  return errores;
}

export function hayErroresLogin(errores: ErroresLogin): boolean {
  return Object.values(errores).some(Boolean);
}
