import type {
  CatalogosBusqueda,
  CategoriaBusqueda,
  CondicionBusqueda,
  OpcionNumerica,
} from "../../domain/entities/CatalogosBusqueda";

function comoObjeto(valor: unknown): Record<string, unknown> | null {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor)
    ? Object.fromEntries(Object.entries(valor))
    : null;
}

function lista(valor: unknown): unknown[] {
  return Array.isArray(valor) ? valor : [];
}

function aOpcionNumerica(item: unknown): OpcionNumerica | null {
  const obj = comoObjeto(item);
  if (!obj) return null;
  const { id, nombre } = obj;
  return typeof id === "number" && typeof nombre === "string" && nombre !== ""
    ? { id, nombre }
    : null;
}

function aCategoria(item: unknown): CategoriaBusqueda | null {
  const base = aOpcionNumerica(item);
  const tipo = comoObjeto(item)?.tipo;
  return base ? { ...base, tipo: typeof tipo === "string" ? tipo : "" } : null;
}

function sinNulos<T>(items: (T | null)[]): T[] {
  return items.filter((i): i is T => i !== null);
}

/** Une las condiciones de Carta y Videojuego sin repetir códigos. */
function aCondiciones(guia: unknown): CondicionBusqueda[] {
  const porCodigo = new Map<string, CondicionBusqueda>();
  for (const grupo of Object.values(comoObjeto(guia) ?? {})) {
    for (const item of lista(grupo)) {
      const obj = comoObjeto(item);
      const codigo = obj?.codigo;
      const nombre = obj?.nombre;
      if (
        typeof codigo === "string" &&
        codigo !== "" &&
        !porCodigo.has(codigo)
      ) {
        porCodigo.set(codigo, {
          codigo,
          nombre: typeof nombre === "string" && nombre ? nombre : codigo,
        });
      }
    }
  }
  return [...porCodigo.values()];
}

/** `GET /catalogos` → categorías, juegos, plataformas y condiciones del panel. */
export function aCatalogosBusqueda(
  data: unknown,
): Omit<CatalogosBusqueda, "ciudades"> | undefined {
  const raiz = comoObjeto(data);
  if (!raiz) return undefined;
  return {
    categorias: sinNulos(lista(raiz.categorias).map(aCategoria)),
    juegos: sinNulos(lista(raiz.juegos).map(aOpcionNumerica)),
    plataformas: sinNulos(lista(raiz.plataformas).map(aOpcionNumerica)),
    condiciones: aCondiciones(raiz.guiaCondiciones),
  };
}

/** `GET /catalogos/ciudades` → nombres de ciudad (el filtro del backend es por nombre). */
export function aCiudades(data: unknown): string[] {
  const nombres: string[] = [];
  for (const item of lista(data)) {
    const nombre = comoObjeto(item)?.nombre;
    if (typeof nombre === "string" && nombre !== "") nombres.push(nombre);
  }
  return nombres;
}
