import type { Ciudad } from "../entities/Ciudad";
import type {
  CampoRegistro,
  DatosRegistro,
  ErroresRegistro,
  NuevaCuenta,
} from "../entities/Registro";
import { CAMPOS_REGISTRO } from "../entities/Registro";

/**
 * Reglas de registro. Deben coincidir con las del back y con las restricciones
 * de la base de datos (HU-01.1). Son funciones puras: no dependen de React ni de la red.
 */
const PATRON_USUARIO = /^[A-Za-z0-9_.]{3,30}$/;
const PATRON_CORREO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const CORREO_MAXIMO = 254;
const CONTRASENA_MINIMA = 8;
const PREFIJO_PAIS = "504";
const DIGITOS_TELEFONO = 8;

export const soloDigitos = (texto: string): string => texto.replace(/\D/g, "");

/** Acepta «9999-1234», «+504 9999 1234» o «50499991234» y deja los 8 dígitos locales. */
export const normalizarDigitosTelefono = (texto: string): string => {
  let digitos = soloDigitos(texto);
  if (digitos.startsWith(PREFIJO_PAIS) && digitos.length > DIGITOS_TELEFONO) {
    digitos = digitos.slice(PREFIJO_PAIS.length);
  }
  return digitos.slice(0, DIGITOS_TELEFONO);
};

export interface RequisitoContrasena {
  id: "longitud" | "letra" | "numero";
  texto: string;
  cumple: boolean;
}

export const requisitosContrasena = (
  contrasena: string,
): RequisitoContrasena[] => [
  {
    id: "longitud",
    texto: `Al menos ${CONTRASENA_MINIMA} caracteres`,
    cumple: contrasena.length >= CONTRASENA_MINIMA,
  },
  { id: "letra", texto: "Una letra", cumple: /[A-Za-zÀ-ÿ]/.test(contrasena) },
  { id: "numero", texto: "Un número", cumple: /\d/.test(contrasena) },
];

type Regla = (datos: DatosRegistro) => string | undefined;

/** Una regla por campo (Strategy): agregar un campo no modifica las demás. */
const REGLAS: Record<CampoRegistro, Regla> = {
  usuario: ({ usuario }) => {
    const valor = usuario.trim();
    if (!valor) return "Ingrese un nombre de usuario";
    if (valor.length < 3) return "Debe tener al menos 3 caracteres";
    if (valor.length > 30) return "Debe tener 30 caracteres como máximo";
    if (!PATRON_USUARIO.test(valor))
      return "Use solo letras, números, punto o guion bajo";
    return undefined;
  },
  correo: ({ correo }) => {
    const valor = correo.trim();
    if (!valor) return "Ingrese su correo";
    if (valor.length > CORREO_MAXIMO || !PATRON_CORREO.test(valor)) {
      return "Ingrese un correo válido, por ejemplo nombre@correo.com";
    }
    return undefined;
  },
  telefono: ({ telefono }) => {
    if (!telefono) return "Ingrese su teléfono";
    if (telefono.length !== DIGITOS_TELEFONO)
      return "Ingrese los 8 dígitos de su teléfono";
    return undefined;
  },
  ciudad: ({ ciudad }) => (ciudad ? undefined : "Seleccione su ciudad"),
  contrasena: ({ contrasena }) => {
    if (!contrasena) return "Ingrese una contraseña";
    if (requisitosContrasena(contrasena).some((r) => !r.cumple)) {
      return "La contraseña no cumple los requisitos";
    }
    return undefined;
  },
  confirmarContrasena: ({ contrasena, confirmarContrasena }) => {
    if (!confirmarContrasena) return "Confirme su contraseña";
    if (confirmarContrasena !== contrasena)
      return "Las contraseñas no coinciden";
    return undefined;
  },
};

export const validarCampo = (
  campo: CampoRegistro,
  datos: DatosRegistro,
): string | undefined => REGLAS[campo](datos);

export const validarRegistro = (datos: DatosRegistro): ErroresRegistro => {
  const errores: ErroresRegistro = {};
  for (const campo of CAMPOS_REGISTRO) {
    const mensaje = validarCampo(campo, datos);
    if (mensaje) errores[campo] = mensaje;
  }
  return errores;
};

export const hayErrores = (errores: ErroresRegistro): boolean =>
  Object.keys(errores).length > 0;

/** Solo se llama con datos ya validados. La contraseña nunca se recorta. */
export const normalizarRegistro = (
  datos: DatosRegistro,
  ciudad: Ciudad,
): NuevaCuenta => ({
  usuario: datos.usuario.trim(),
  correo: datos.correo.trim().toLowerCase(),
  telefono: `+${PREFIJO_PAIS}${datos.telefono}`,
  ciudad,
  contrasena: datos.contrasena,
});
