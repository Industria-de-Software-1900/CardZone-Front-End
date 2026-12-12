/** Paso del flujo de publicar al que pertenece un campo con error. */
export type PasoPublicacion = 1 | 2 | 3;

export interface ErrorCampoPublicacion {
  /** Nombre del campo tal como lo devuelve el backend (ej. `Precio`, `DetalleTcg.JuegoId`). */
  campo: string;
  paso: PasoPublicacion;
  mensaje: string;
}

export type PublicarFallo =
  | { tipo: "validacion"; errores: ErrorCampoPublicacion[] }
  | { tipo: "catalogo"; mensaje: string }
  | { tipo: "sesion" }
  | { tipo: "sinPermiso"; mensaje: string }
  | { tipo: "limite"; mensaje: string }
  | { tipo: "noEncontrada" }
  | { tipo: "conflicto"; mensaje: string }
  | { tipo: "servidor"; mensaje: string }
  | { tipo: "red" };

const CAMPOS_PASO_1: readonly string[] = [
  "titulo",
  "categoriaid",
  "condiciondeclarada",
  "detalletcg",
  "detallevideojuego",
];
const CAMPOS_PASO_2: readonly string[] = ["fotos"];

/**
 * Decide en qué paso se muestra un error del backend a partir del campo
 * (`Fotos[0].Url` → Paso 2, `DetalleTcg.JuegoId` → Paso 1). Lo desconocido va al Paso 3.
 */
export function pasoDeCampo(campo: string): PasoPublicacion {
  const raiz = campo.split(/[.[]/)[0]?.toLowerCase() ?? "";
  if (CAMPOS_PASO_1.includes(raiz)) return 1;
  if (CAMPOS_PASO_2.includes(raiz)) return 2;
  return 3;
}
