import type { AnuncioPortada } from "./domain/entities/Portada";

export function anuncioDePrueba(
  id: string,
  cambios: Partial<AnuncioPortada> = {},
): AnuncioPortada {
  return {
    id,
    titulo: `Anuncio ${id}`,
    precio: 3500,
    condicion: "NM",
    ciudad: "Tegucigalpa",
    fotoPrincipal: null,
    vendedorVerificado: false,
    ...cambios,
  };
}
