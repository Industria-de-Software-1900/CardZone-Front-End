import { parsearMonto } from "../../../../core/format/moneda";
import { fail, ok, type Result } from "../../../../core/result/Result";
import type { BorradorPublicacion } from "../entities/BorradorPublicacion";
import { modalidadLlevaPrecio } from "../entities/DatosPaso3";
import type {
  CatalogosPublicacion,
  OpcionCatalogo,
} from "../entities/CatalogosPublicacion";
import {
  SLOT_REVERSO,
  SLOTS_FOTO,
  type FotosPublicacion,
} from "../entities/FotoPublicacion";
import type {
  DetalleNuevaPublicacion,
  FotoNuevaPublicacion,
  NuevaPublicacion,
} from "../entities/NuevaPublicacion";
import {
  pasoDeCampo,
  type ErrorCampoPublicacion,
  type PublicarFallo,
} from "../errors/PublicarFallo";
import { esPaso2Completo } from "../validation/reglasPaso2";
import { validarPaso1 } from "../validation/reglasPaso1";
import { validarPaso3 } from "../validation/reglasPaso3";

const MENSAJE_VOLVER_PASO_1 =
  "El catálogo no está disponible. Vuelva al Paso 1 y elija de nuevo las opciones.";

const falloCatalogo = (): Result<never, PublicarFallo> =>
  fail({ tipo: "catalogo", mensaje: MENSAJE_VOLVER_PASO_1 });

function aEntero(id: string | null): number | null {
  if (id === null || !/^\d+$/.test(id)) return null;
  return Number(id);
}

export function erroresDeBorrador(
  borrador: BorradorPublicacion,
): ErrorCampoPublicacion[] {
  const errores: ErrorCampoPublicacion[] = [];
  for (const [campo, mensaje] of Object.entries(validarPaso1(borrador))) {
    if (mensaje) errores.push({ campo, paso: 1, mensaje });
  }
  if (!esPaso2Completo(borrador.fotos)) {
    errores.push({
      campo: "Fotos",
      paso: 2,
      mensaje: "Suba la foto del frente y la del reverso",
    });
  }
  for (const [campo, mensaje] of Object.entries(validarPaso3(borrador.paso3))) {
    if (mensaje) errores.push({ campo, paso: pasoDeCampo(campo), mensaje });
  }
  return errores;
}

function fotosSubidas(fotos: FotosPublicacion): FotoNuevaPublicacion[] {
  const subidas: FotoNuevaPublicacion[] = [];
  for (const slot of SLOTS_FOTO) {
    const foto = fotos[slot];
    if (foto.estado === "subida") {
      subidas.push({
        url: foto.url,
        orden: slot,
        esReverso: slot === SLOT_REVERSO,
      });
    }
  }
  return subidas;
}

const etiquetaDe = (opciones: OpcionCatalogo[], id: string): string =>
  opciones.find((o) => o.id === id)?.etiqueta ?? id;

function categoriaId(
  catalogos: CatalogosPublicacion,
  tipo: "Carta" | "Videojuego",
): number | null {
  const candidatas = catalogos.categorias
    .filter((c) => c.tipo === tipo)
    .sort((a, b) => a.orden - b.orden);
  return candidatas[0]?.id ?? null;
}

/**
 * Convierte el borrador (ids de opciones, textos) en la publicación que entiende el backend
 * (ids numéricos y códigos). Falla con los errores por paso si el borrador está incompleto,
 * o con `catalogo` si algún id no se puede resolver (por ejemplo, catálogo de respaldo).
 */
export function construirNuevaPublicacion(
  borrador: BorradorPublicacion,
  catalogos: CatalogosPublicacion,
): Result<NuevaPublicacion, PublicarFallo> {
  const errores = erroresDeBorrador(borrador);
  if (errores.length > 0) return fail({ tipo: "validacion", errores });

  const { paso3 } = borrador;
  const modalidad = paso3.modalidad;
  if (modalidad === null) return fail({ tipo: "validacion", errores: [] });

  let titulo: string;
  let catId: number | null;
  let condicionDeclarada: string | null;
  let detalle: DetalleNuevaPublicacion;

  if (borrador.categoria === "carta") {
    const { carta } = borrador;
    const juegoId = aEntero(carta.juegoId);
    catId = categoriaId(catalogos, "Carta");
    if (juegoId === null || catId === null || !carta.idiomaId)
      return falloCatalogo();
    titulo = carta.nombre.trim();
    condicionDeclarada = carta.condicionId;
    detalle = {
      tipo: "carta",
      juegoId,
      setEdicion: carta.setEdicion.trim(),
      idioma: carta.idiomaId,
      graduada: carta.graduada === true,
    };
  } else {
    const { videojuego } = borrador;
    const plataformaId = aEntero(videojuego.plataformaId);
    catId = categoriaId(catalogos, "Videojuego");
    if (plataformaId === null || catId === null || !videojuego.regionId) {
      return falloCatalogo();
    }
    titulo = videojuego.nombre.trim();
    condicionDeclarada = videojuego.condicionId;
    detalle = {
      tipo: "videojuego",
      plataformaId,
      region: videojuego.regionId,
      contenidoCaja: videojuego.contenidoId
        ? etiquetaDe(catalogos.contenidos, videojuego.contenidoId)
        : "",
    };
  }

  if (!condicionDeclarada) return falloCatalogo();

  const lleva = modalidadLlevaPrecio(modalidad);
  return ok({
    titulo,
    descripcion: paso3.descripcion.trim(),
    categoriaId: catId,
    condicionDeclarada,
    detalle,
    fotos: fotosSubidas(borrador.fotos),
    precio: lleva ? parsearMonto(paso3.precio) : null,
    modalidad,
    metodosPago: lleva ? paso3.metodosPago : [],
    tipoEntrega: paso3.tipoEntrega,
    costoEnvio: paso3.tipoEntrega.includes("Encomienda")
      ? (parsearMonto(paso3.costoEnvio) ?? 0)
      : 0,
    ciudad: paso3.ciudad.trim(),
  });
}
