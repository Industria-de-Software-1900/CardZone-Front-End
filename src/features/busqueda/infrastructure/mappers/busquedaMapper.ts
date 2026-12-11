import type { FiltrosBusqueda } from "../../domain/entities/FiltrosBusqueda";
import type {
  PaginaResultados,
  ResultadoBusqueda,
} from "../../domain/entities/ResultadoBusqueda";
import type {
  PaginaResultadosDto,
  ResultadoBusquedaDto,
} from "../dto/BusquedaDto";

/** Query string de `GET /publicaciones/buscar`; solo incluye los parámetros con valor. */
export function aQueryBusqueda(filtros: FiltrosBusqueda): string {
  const params: [string, string][] = [];
  const agregar = (clave: string, valor: string | number | null) => {
    if (valor !== null && valor !== "") params.push([clave, String(valor)]);
  };
  agregar("Q", filtros.texto);
  agregar("Categoria", filtros.categoria);
  agregar("Juego", filtros.juego);
  agregar("Plataforma", filtros.plataforma);
  agregar("Condicion", filtros.condicion);
  agregar("PrecioMin", filtros.precioMin);
  agregar("PrecioMax", filtros.precioMax);
  agregar("Ciudad", filtros.ciudad);
  if (filtros.soloVerificados) agregar("SoloVerificados", "true");
  if (filtros.orden !== "relevancia") agregar("Orden", filtros.orden);
  agregar("Pagina", filtros.pagina);
  agregar("Tamano", filtros.tamano);
  return params.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
}

function aResultado(dto: ResultadoBusquedaDto): ResultadoBusqueda | null {
  if (!dto.id) return null;
  return {
    id: dto.id,
    titulo: dto.titulo ?? "",
    precio: dto.precio ?? null,
    modalidad: dto.modalidad ?? "",
    condicionDeclarada: dto.condicionDeclarada ?? "",
    condicionVerificada: dto.condicionVerificada ?? null,
    ciudad: dto.ciudad ?? "",
    fotoPrincipal: dto.fotoPrincipal ?? null,
    creadoEn: dto.creadoEn ?? "",
    vendedor: {
      id: dto.vendedor?.id ?? "",
      nombreUsuario: dto.vendedor?.nombreUsuario ?? "",
      promedio: dto.vendedor?.promedioVendedor ?? null,
      identidadVerificada: dto.vendedor?.identidadVerificada ?? false,
    },
  };
}

export function aPaginaResultados(dto: PaginaResultadosDto): PaginaResultados {
  const items: ResultadoBusqueda[] = [];
  for (const item of dto.items ?? []) {
    const resultado = aResultado(item);
    if (resultado) items.push(resultado);
  }
  return {
    items,
    pagina: dto.pagina ?? 1,
    tamanoPagina: dto.tamanoPagina ?? items.length,
    total: dto.total ?? items.length,
  };
}
