import {
  type OpcionesAlerta,
  type TipoCategoriaAlerta,
} from "../entities/Alerta";
import {
  crearFormularioAlertaVacio,
  type FormularioAlerta,
} from "../validation/reglasAlerta";

/** Datos con los que puede abrirse «Nueva alerta» (los filtros de una búsqueda, como texto). */
export interface ParametrosNuevaAlerta {
  texto?: string;
  /** Id numérico de la categoría del buscador; se convierte a su código. */
  categoriaId?: string;
  condicion?: string;
  ciudad?: string;
  precioMaximo?: string;
}

/** Formulario inicial: vacío, o precargado con una búsqueda si las opciones permiten resolverla. */
export function formularioInicialDeAlerta(
  params: ParametrosNuevaAlerta | undefined,
  opciones: OpcionesAlerta | null,
): FormularioAlerta {
  const vacio = crearFormularioAlertaVacio();
  if (!params) return vacio;

  const categoria =
    opciones?.categorias.find((c) => c.id === params.categoriaId) ?? null;
  const tipo: TipoCategoriaAlerta | null = categoria?.tipo ?? null;
  const condicionValida =
    params.condicion && tipo
      ? opciones?.condiciones[tipo].some((c) => c.codigo === params.condicion)
      : false;

  return {
    texto: params.texto?.trim() ?? "",
    categoria: categoria?.codigo ?? null,
    condicion: condicionValida && params.condicion ? [params.condicion] : [],
    ciudad: params.ciudad?.trim() ?? "",
    precioMaximo: params.precioMaximo?.trim() ?? "",
  };
}
