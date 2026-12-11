import type {
  CatalogosPublicacion,
  OpcionCatalogo,
} from "../../domain/entities/CatalogosPublicacion";

function comoObjeto(valor: unknown): Record<string, unknown> | null {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor)
    ? (valor as Record<string, unknown>)
    : null;
}

function leerLista(
  origen: Record<string, unknown>,
  clavesPosibles: readonly string[],
): unknown[] {
  for (const clave of clavesPosibles) {
    const encontrado = origen[clave];
    if (Array.isArray(encontrado)) {
      return encontrado;
    }
  }
  return [];
}

function aOpcionCatalogo(item: unknown): OpcionCatalogo | null {
  if (typeof item === "string") {
    const limpio = item.trim();
    return limpio ? { id: limpio, etiqueta: limpio } : null;
  }

  const obj = comoObjeto(item);
  if (!obj) return null;

  const idCrudo = obj.id ?? obj.Id ?? obj.codigo ?? obj.Codigo ?? obj.clave;
  const etiquetaCruda =
    obj.etiqueta ??
    obj.Etiqueta ??
    obj.nombre ??
    obj.Nombre ??
    obj.descripcion ??
    obj.Descripcion;

  const id =
    typeof idCrudo === "string" || typeof idCrudo === "number"
      ? String(idCrudo).trim()
      : "";
  const etiqueta =
    typeof etiquetaCruda === "string" ? etiquetaCruda.trim() : "";

  if (!id && !etiqueta) return null;

  const descripcion =
    typeof obj.descripcion === "string" && obj.descripcion !== etiqueta
      ? obj.descripcion.trim()
      : undefined;

  return {
    id: id || etiqueta,
    etiqueta: etiqueta || id,
    ...(descripcion ? { descripcion } : {}),
  };
}

function mapearLista(
  origen: Record<string, unknown>,
  claves: readonly string[],
): OpcionCatalogo[] {
  const crudos = leerLista(origen, claves);
  const opciones: OpcionCatalogo[] = [];
  for (const item of crudos) {
    const opcion = aOpcionCatalogo(item);
    if (opcion) opciones.push(opcion);
  }
  return opciones;
}

/**
 * Adaptador API -> Dominio para GET /api/v1/catalogos.
 * Soporta respuestas directas o envueltas en `data`/`result`, en camelCase o PascalCase.
 */
export function aCatalogosPublicacion(
  data: unknown,
): CatalogosPublicacion | undefined {
  const raiz = comoObjeto(data);
  if (!raiz) return undefined;

  const cuerpo =
    comoObjeto(raiz.data) ??
    comoObjeto(raiz.Data) ??
    comoObjeto(raiz.result) ??
    raiz;

  const catalogos: CatalogosPublicacion = {
    juegos: mapearLista(cuerpo, ["juegos", "Juegos", "juegosTcg", "JuegosTcg"]),
    idiomas: mapearLista(cuerpo, ["idiomas", "Idiomas"]),
    condiciones: mapearLista(cuerpo, ["condiciones", "Condiciones"]),
    plataformas: mapearLista(cuerpo, ["plataformas", "Plataformas"]),
    regiones: mapearLista(cuerpo, ["regiones", "Regiones"]),
    contenidos: mapearLista(cuerpo, [
      "contenidos",
      "Contenidos",
      "contenidosVideojuego",
      "ContenidosVideojuego",
    ]),
  };

  const tieneAlgunCatalogo = Object.values(catalogos).some(
    (lista) => lista.length > 0,
  );
  return tieneAlgunCatalogo ? catalogos : undefined;
}
