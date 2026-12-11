import type {
  BorradorPublicacion,
  DatosCartaPaso1,
  DatosVideojuegoPaso1,
} from "../domain/entities/BorradorPublicacion";
import type { CategoriaArticulo } from "../domain/entities/CatalogosPublicacion";

/**
 * Contrato para el almacenamiento en memoria del borrador de publicación (DIP).
 */
export interface EstadoBorradorPublicacion {
  borrador: BorradorPublicacion;
  cambiarCategoria: (categoria: CategoriaArticulo) => void;
  actualizarCarta: <K extends keyof DatosCartaPaso1>(
    campo: K,
    valor: DatosCartaPaso1[K],
  ) => void;
  actualizarVideojuego: <K extends keyof DatosVideojuegoPaso1>(
    campo: K,
    valor: DatosVideojuegoPaso1[K],
  ) => void;
  reiniciar: () => void;
}
