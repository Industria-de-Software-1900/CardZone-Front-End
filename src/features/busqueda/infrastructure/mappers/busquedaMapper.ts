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
  if (filtros.texto !== "") params.push(["Q", filtros.texto]);
  params.push(["Pagina", String(filtros.pagina)]);
  params.push(["Tamano", String(filtros.tamano)]);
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
