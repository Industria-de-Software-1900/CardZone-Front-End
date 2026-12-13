/** HU-08.1: calificar a la contraparte de un pedido completado y ver la reputación. */

export type RolResena = "Vendedor" | "Comprador";

export interface Resena {
  id: string;
  estrellas: number;
  comentario: string;
  /** Papel que tuvo el calificado en el pedido. */
  rol: RolResena;
  creadoEn: Date | null;
  autor: { id: string; nombre: string; fotoUrl: string | null };
}

export const ESTRELLAS_MIN = 1;
export const ESTRELLAS_MAX = 5;
export const COMENTARIO_MAXIMO = 500;

export type ResenaFallo =
  | { tipo: "red" }
  | { tipo: "servidor" }
  | { tipo: "sesion" }
  | { tipo: "ya-calificado" }
  | { tipo: "no-encontrado" }
  | { tipo: "rechazado"; mensaje: string };

export function mensajeResenaFallo(f: ResenaFallo): string {
  switch (f.tipo) {
    case "red":
      return "No hay conexión. Revisa tu internet e inténtalo de nuevo.";
    case "sesion":
      return "Tu sesión expiró. Inicia sesión de nuevo.";
    case "ya-calificado":
      return "Ya calificaste este pedido.";
    case "no-encontrado":
      return "No encontramos este pedido.";
    case "rechazado":
      return f.mensaje;
    default:
      return "Ocurrió un error en el servidor. Inténtalo más tarde.";
  }
}

/** Reglas del backend (CrearResenaRequestValidator). */
export function validarResena(
  estrellas: number,
  comentario: string,
): string | null {
  if (
    !Number.isInteger(estrellas) ||
    estrellas < ESTRELLAS_MIN ||
    estrellas > ESTRELLAS_MAX
  )
    return "Elige de 1 a 5 estrellas.";
  if (comentario.trim().length > COMENTARIO_MAXIMO)
    return `El comentario no puede superar ${COMENTARIO_MAXIMO} caracteres.`;
  return null;
}

const ETIQUETAS_ESTRELLAS = [
  "",
  "Muy mala",
  "Mala",
  "Regular",
  "Buena",
  "Excelente",
];

export const etiquetaEstrellas = (n: number): string =>
  ETIQUETAS_ESTRELLAS[n] ?? "";

/** "4.5" o "Sin calificaciones". */
export const textoPromedio = (promedio: number | null): string =>
  promedio === null ? "Sin calificaciones" : promedio.toFixed(1);
