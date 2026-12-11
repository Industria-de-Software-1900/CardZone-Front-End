import type {
  BorradorPublicacion,
  DatosCartaPaso1,
  DatosVideojuegoPaso1,
} from "../entities/BorradorPublicacion";
import type { CategoriaArticulo } from "../entities/CatalogosPublicacion";

export type CampoCartaPaso1 = keyof DatosCartaPaso1;
export type CampoVideojuegoPaso1 = keyof DatosVideojuegoPaso1;
export type CampoPaso1 = CampoCartaPaso1 | CampoVideojuegoPaso1;
export type ErroresPaso1 = Partial<Record<CampoPaso1, string>>;

interface ReglaCampo<T> {
  campo: keyof T & CampoPaso1;
  validar: (valor: T[keyof T]) => string | undefined;
}

const requeridoTexto =
  (mensaje: string) =>
  (valor: unknown): string | undefined =>
    typeof valor === "string" && valor.trim().length > 0 ? undefined : mensaje;

const requeridoSeleccion =
  (mensaje: string) =>
  (valor: unknown): string | undefined =>
    typeof valor === "string" && valor.trim().length > 0 ? undefined : mensaje;

const requeridoBooleano =
  (mensaje: string) =>
  (valor: unknown): string | undefined =>
    typeof valor === "boolean" ? undefined : mensaje;

function evaluarReglas<T>(
  datos: T,
  reglas: readonly ReglaCampo<T>[],
): ErroresPaso1 {
  const errores: ErroresPaso1 = {};
  for (const regla of reglas) {
    const error = regla.validar(datos[regla.campo]);
    if (error) {
      errores[regla.campo] = error;
    }
  }
  return errores;
}

const REGLAS_CARTA: readonly ReglaCampo<DatosCartaPaso1>[] = [
  { campo: "nombre", validar: requeridoTexto("Ingresa el nombre de la carta") },
  { campo: "juegoId", validar: requeridoSeleccion("Selecciona un juego") },
  {
    campo: "setEdicion",
    validar: requeridoTexto("Ingresa el set o edición"),
  },
  { campo: "idiomaId", validar: requeridoSeleccion("Selecciona el idioma") },
  {
    campo: "condicionId",
    validar: requeridoSeleccion("Selecciona la condición"),
  },
  {
    campo: "graduada",
    validar: requeridoBooleano("Indica si la carta está graduada"),
  },
];

const REGLAS_VIDEOJUEGO: readonly ReglaCampo<DatosVideojuegoPaso1>[] = [
  {
    campo: "nombre",
    validar: requeridoTexto("Ingresa el nombre del videojuego"),
  },
  {
    campo: "plataformaId",
    validar: requeridoSeleccion("Selecciona la plataforma"),
  },
  { campo: "regionId", validar: requeridoSeleccion("Selecciona la región") },
  {
    campo: "contenidoId",
    validar: requeridoSeleccion("Selecciona el contenido incluido"),
  },
  {
    campo: "condicionId",
    validar: requeridoSeleccion("Selecciona la condición"),
  },
];

/**
 * Patrón Strategy: cada categoría define sus propias reglas de validación sin acoplar la UI.
 */
export interface EstrategiaValidacionPaso1 {
  validar(borrador: BorradorPublicacion): ErroresPaso1;
}

const ESTRATEGIAS_VALIDACION: Record<
  CategoriaArticulo,
  EstrategiaValidacionPaso1
> = {
  carta: {
    validar: (borrador) => evaluarReglas(borrador.carta, REGLAS_CARTA),
  },
  videojuego: {
    validar: (borrador) =>
      evaluarReglas(borrador.videojuego, REGLAS_VIDEOJUEGO),
  },
};

export function validarPaso1(borrador: BorradorPublicacion): ErroresPaso1 {
  return ESTRATEGIAS_VALIDACION[borrador.categoria].validar(borrador);
}

export function esPaso1Completo(borrador: BorradorPublicacion): boolean {
  return Object.keys(validarPaso1(borrador)).length === 0;
}
