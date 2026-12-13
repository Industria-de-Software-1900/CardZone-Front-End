import { requisitosContrasena } from "../../auth/domain/validation/reglasRegistro";

// ---------- Verificación de contacto (HU-01.4) ----------

export type Canal = "correo" | "telefono";
export type CanalFaltante = Canal | "ambos";

export const LONGITUD_CODIGO = 6;
export const SEGUNDOS_REENVIO = 60;

export interface EstadoContacto {
  correo: string;
  correoVerificado: boolean;
  /** Teléfono enmascarado; null si la cuenta no tiene teléfono. */
  telefono: string | null;
  telefonoVerificado: boolean;
  puedePublicarYComprar: boolean;
}

export interface CodigoEnviado {
  canal: Canal;
  destino: string;
  reintentoEnSegundos: number;
}

export function canalesPendientes(estado: EstadoContacto): Canal[] {
  const pendientes: Canal[] = [];
  if (!estado.correoVerificado) pendientes.push("correo");
  if (!estado.telefonoVerificado) pendientes.push("telefono");
  return pendientes;
}

export function canalFaltante(estado: EstadoContacto): CanalFaltante | null {
  const pendientes = canalesPendientes(estado);
  if (pendientes.length === 0) return null;
  return pendientes.length === 2 ? "ambos" : pendientes[0];
}

export function textoCanalFaltante(canal: CanalFaltante): string {
  if (canal === "correo") return "Falta verificar: correo electrónico";
  if (canal === "telefono") return "Falta verificar: teléfono";
  return "Falta verificar: correo electrónico y teléfono";
}

/** Toma solo dígitos y corta a 6: sirve para pegar "Tu código es 123 456". */
export function extraerCodigo(texto: string): string {
  return texto.replace(/\D/g, "").slice(0, LONGITUD_CODIGO);
}

export function codigoCompleto(codigo: string): boolean {
  return new RegExp(`^\\d{${LONGITUD_CODIGO}}$`).test(codigo);
}

// ---------- Recuperar contraseña (HU-01.3) ----------

const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarCorreo(correo: string): string | undefined {
  const valor = correo.trim();
  if (!valor) return "Ingresa tu correo electrónico";
  if (!PATRON_CORREO.test(valor)) return "Ingresa un correo válido";
  return undefined;
}

export interface ErroresNuevaContrasena {
  contrasena?: string;
  confirmacion?: string;
}

/** Mismas reglas que el registro: 8+ caracteres, una letra y un número. */
export function validarNuevaContrasena(
  contrasena: string,
  confirmacion: string,
): ErroresNuevaContrasena {
  const errores: ErroresNuevaContrasena = {};
  if (!contrasena) errores.contrasena = "Ingresa una contraseña";
  else if (requisitosContrasena(contrasena).some((r) => !r.cumple))
    errores.contrasena = "La contraseña no cumple los requisitos";
  if (!confirmacion) errores.confirmacion = "Confirma tu contraseña";
  else if (confirmacion !== contrasena)
    errores.confirmacion = "Las contraseñas no coinciden";
  return errores;
}

export interface Restablecimiento {
  correo: string;
  token: string;
  nuevaContrasena: string;
}

// ---------- Perfil (HU-01.5) ----------

export interface AnuncioPerfil {
  id: string;
  titulo: string;
  precio: number | null;
  condicion: string;
  fotoUrl: string | null;
}

export interface PerfilPublico {
  id: string;
  nombreUsuario: string;
  fotoUrl: string | null;
  ciudad: string;
  descripcion: string;
  plan: string;
  fechaRegistro: Date | null;
  /** Promedio como vendedor; null si aún no tiene calificaciones. */
  calificacion: number | null;
  /** Promedio como comprador (HU-08.1); null si aún no tiene calificaciones. */
  calificacionComprador: number | null;
  ventasCompletadas: number;
  anuncios: AnuncioPerfil[];
}

export interface EdicionPerfil {
  nombreUsuario: string;
  ciudad: string;
  descripcion: string;
}

export type ErroresEdicionPerfil = Partial<Record<keyof EdicionPerfil, string>>;

export const DESCRIPCION_MAXIMA = 300;
const PATRON_NOMBRE_USUARIO = /^[A-Za-z0-9_-]{3,20}$/;

/** Reglas del backend (ActualizarPerfilRequestValidator). */
export function validarEdicionPerfil(e: EdicionPerfil): ErroresEdicionPerfil {
  const errores: ErroresEdicionPerfil = {};
  const nombre = e.nombreUsuario.trim();
  if (!nombre) errores.nombreUsuario = "Ingresa un nombre de usuario";
  else if (nombre.length < 3 || nombre.length > 20)
    errores.nombreUsuario = "Debe tener entre 3 y 20 caracteres";
  else if (!PATRON_NOMBRE_USUARIO.test(nombre))
    errores.nombreUsuario = "Usa solo letras, números, guion o guion bajo";
  const ciudad = e.ciudad.trim();
  if (!ciudad) errores.ciudad = "Elige tu ciudad";
  else if (ciudad.length > 80) errores.ciudad = "Máximo 80 caracteres";
  if (e.descripcion.trim().length > DESCRIPCION_MAXIMA)
    errores.descripcion = `Máximo ${DESCRIPCION_MAXIMA} caracteres`;
  return errores;
}

export function iniciales(nombre: string): string {
  const partes = nombre
    .trim()
    .split(/[\s._-]+/)
    .filter(Boolean);
  if (partes.length === 0) return "CZ";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
}

const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

/** "Miembro desde enero 2025". */
export function textoMiembroDesde(fecha: Date | null): string | null {
  if (!fecha) return null;
  return `Miembro desde ${MESES[fecha.getMonth()]} ${fecha.getFullYear()}`;
}

export function esPlanPremium(plan: string): boolean {
  return plan.trim().toLowerCase() === "premium";
}

// ---------- Fallos ----------

export type CuentaFallo =
  | { tipo: "red" }
  | { tipo: "servidor" }
  | { tipo: "sesion" }
  | { tipo: "no-encontrado" }
  | { tipo: "enlace-invalido"; mensaje: string }
  | { tipo: "espera"; mensaje: string; segundos: number | null }
  | { tipo: "rechazado"; mensaje: string };

export const MENSAJE_CORREO_NO_DISPONIBLE =
  "No pudimos enviar el correo en este momento. Inténtalo más tarde.";

/**
 * Mensaje cuando falla un envío de correo (recuperar contraseña, código de verificación).
 * Si el servidor no puede enviarlo (correo sin configurar o caído) se dice con claridad,
 * en lugar del error genérico; el resto de fallos conserva su texto.
 */
export function mensajeFalloEnvioCorreo(fallo: CuentaFallo): string {
  return fallo.tipo === "servidor"
    ? MENSAJE_CORREO_NO_DISPONIBLE
    : mensajeCuentaFallo(fallo);
}

export function mensajeCuentaFallo(fallo: CuentaFallo): string {
  switch (fallo.tipo) {
    case "red":
      return "No hay conexión. Revisa tu internet e inténtalo de nuevo.";
    case "sesion":
      return "Tu sesión expiró. Inicia sesión de nuevo.";
    case "no-encontrado":
      return "No encontramos este perfil.";
    case "enlace-invalido":
    case "espera":
    case "rechazado":
      return fallo.mensaje;
    default:
      return "Ocurrió un error en el servidor. Inténtalo más tarde.";
  }
}
