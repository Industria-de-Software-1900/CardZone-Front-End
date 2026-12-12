import type {
  BorradorPublicacion,
  DatosCartaPaso1,
  DatosVideojuegoPaso1,
} from "../domain/entities/BorradorPublicacion";
import type { DatosPaso3 } from "../domain/entities/DatosPaso3";
import type { CategoriaArticulo } from "../domain/entities/CatalogosPublicacion";
import type { EdicionEnCurso } from "../domain/entities/PublicacionParaEditar";
import type { EstadoFoto, SlotFoto } from "../domain/entities/FotoPublicacion";

/**
 * Contrato para el almacenamiento en memoria del borrador de publicación (DIP).
 */
export interface EstadoBorradorPublicacion {
  borrador: BorradorPublicacion;
  /** Anuncio que se edita; `null` cuando se publica uno nuevo. */
  edicion: EdicionEnCurso | null;
  iniciarEdicion: (
    edicion: EdicionEnCurso,
    borrador: BorradorPublicacion,
  ) => void;
  cambiarCategoria: (categoria: CategoriaArticulo) => void;
  actualizarCarta: <K extends keyof DatosCartaPaso1>(
    campo: K,
    valor: DatosCartaPaso1[K],
  ) => void;
  actualizarVideojuego: <K extends keyof DatosVideojuegoPaso1>(
    campo: K,
    valor: DatosVideojuegoPaso1[K],
  ) => void;
  actualizarPaso3: <K extends keyof DatosPaso3>(
    campo: K,
    valor: DatosPaso3[K],
  ) => void;
  establecerFoto: (slot: SlotFoto, foto: EstadoFoto) => void;
  reiniciar: () => void;
}
