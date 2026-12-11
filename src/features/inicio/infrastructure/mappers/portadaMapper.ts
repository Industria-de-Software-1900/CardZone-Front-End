import type {
  AnuncioPortada,
  CategoriaPortada,
} from "../../domain/entities/Portada";

function comoObjeto(valor: unknown): Record<string, unknown> | null {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor)
    ? Object.fromEntries(Object.entries(valor))
    : null;
}

function texto(valor: unknown): string {
  return typeof valor === "string" ? valor : "";
}

/** `GET /catalogos` → categorías en el orden del backend. */
export function aCategoriasPortada(data: unknown): CategoriaPortada[] {
  const lista = comoObjeto(data)?.categorias;
  const categorias: { id: number; nombre: string; orden: number }[] = [];
  for (const item of Array.isArray(lista) ? lista : []) {
    const obj = comoObjeto(item);
    const id = obj?.id;
    const nombre = obj?.nombre;
    if (typeof id === "number" && typeof nombre === "string" && nombre) {
      const orden = obj?.orden;
      categorias.push({
        id,
        nombre,
        orden: typeof orden === "number" ? orden : 0,
      });
    }
  }
  return categorias
    .sort((a, b) => a.orden - b.orden)
    .map(({ id, nombre }) => ({ id, nombre }));
}

/** `GET /publicaciones/buscar` → anuncios de un carrusel. */
export function aAnunciosPortada(data: unknown): AnuncioPortada[] {
  const items = comoObjeto(data)?.items;
  const anuncios: AnuncioPortada[] = [];
  for (const item of Array.isArray(items) ? items : []) {
    const obj = comoObjeto(item);
    if (!obj || typeof obj.id !== "string" || obj.id === "") continue;
    const precio = obj.precio;
    const vendedor = comoObjeto(obj.vendedor);
    anuncios.push({
      id: obj.id,
      titulo: texto(obj.titulo),
      precio: typeof precio === "number" ? precio : null,
      condicion:
        texto(obj.condicionVerificada) || texto(obj.condicionDeclarada),
      ciudad: texto(obj.ciudad),
      fotoPrincipal: texto(obj.fotoPrincipal) || null,
      vendedorVerificado: vendedor?.identidadVerificada === true,
    });
  }
  return anuncios;
}
