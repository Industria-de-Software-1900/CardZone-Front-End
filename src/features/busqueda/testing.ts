import type {
  PaginaResultados,
  ResultadoBusqueda,
} from "./domain/entities/ResultadoBusqueda";

export function resultadoDePrueba(
  id: string,
  cambios: Partial<ResultadoBusqueda> = {},
): ResultadoBusqueda {
  return {
    id,
    titulo: `Anuncio ${id}`,
    precio: 3500,
    modalidad: "Venta",
    condicionDeclarada: "NM",
    condicionVerificada: null,
    ciudad: "Tegucigalpa",
    fotoPrincipal: null,
    creadoEn: "2026-12-01T10:00:00Z",
    vendedor: {
      id: "v1",
      nombreUsuario: "carlos",
      promedio: 4.5,
      identidadVerificada: true,
    },
    ...cambios,
  };
}

export function paginaDePrueba(
  ids: string[],
  total = ids.length,
  pagina = 1,
): PaginaResultados {
  return {
    items: ids.map((id) => resultadoDePrueba(id)),
    pagina,
    tamanoPagina: 20,
    total,
  };
}
