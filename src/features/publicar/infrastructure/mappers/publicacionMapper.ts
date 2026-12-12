import { crearBorradorInicial } from "../../domain/entities/BorradorPublicacion";
import {
  METODOS_PAGO,
  MODALIDADES,
  TIPOS_ENTREGA,
} from "../../domain/entities/DatosPaso3";
import {
  crearFotosIniciales,
  SLOTS_FOTO,
  type FotosPublicacion,
} from "../../domain/entities/FotoPublicacion";
import type { NuevaPublicacion } from "../../domain/entities/NuevaPublicacion";
import type { PublicacionParaEditar } from "../../domain/entities/PublicacionParaEditar";
import {
  pasoDeCampo,
  type ErrorCampoPublicacion,
} from "../../domain/errors/PublicarFallo";
import type { CrearPublicacionDto } from "../dto/PublicacionDto";

export function aCrearPublicacionDto(
  publicacion: NuevaPublicacion,
): CrearPublicacionDto {
  const { detalle } = publicacion;
  return {
    titulo: publicacion.titulo,
    descripcion: publicacion.descripcion,
    categoriaId: publicacion.categoriaId,
    condicionDeclarada: publicacion.condicionDeclarada,
    ...(detalle.tipo === "carta"
      ? {
          detalleTcg: {
            juegoId: detalle.juegoId,
            setEdicion: detalle.setEdicion,
            idioma: detalle.idioma,
            graduada: detalle.graduada,
          },
        }
      : {
          detalleVideojuego: {
            plataformaId: detalle.plataformaId,
            region: detalle.region,
            contenidoCaja: detalle.contenidoCaja,
          },
        }),
    fotos: publicacion.fotos,
    precio: publicacion.precio,
    modalidad: publicacion.modalidad,
    metodosPago: publicacion.metodosPago,
    tipoEntrega: publicacion.tipoEntrega,
    costoEnvio: publicacion.costoEnvio,
    ciudad: publicacion.ciudad,
  };
}

function comoObjeto(valor: unknown): Record<string, unknown> | null {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor)
    ? (valor as Record<string, unknown>)
    : null;
}

/** Lee `ValidationProblemDetails` (`{ errors: { Campo: ["mensaje"] } }`) y asigna cada error a su paso. */
export function aErroresDeCampo(data: unknown): ErrorCampoPublicacion[] {
  const errors = comoObjeto(comoObjeto(data)?.errors);
  if (!errors) return [];
  const resultado: ErrorCampoPublicacion[] = [];
  for (const [campo, mensajes] of Object.entries(errors)) {
    if (!Array.isArray(mensajes)) continue;
    for (const mensaje of mensajes) {
      if (typeof mensaje === "string" && mensaje.trim() !== "") {
        resultado.push({ campo, paso: pasoDeCampo(campo), mensaje });
      }
    }
  }
  return resultado;
}

/** Mensaje de un `ProblemDetails` (`detail`, o `title` si no hay detalle). */
export function mensajeDeProblema(data: unknown, porDefecto: string): string {
  const objeto = comoObjeto(data);
  const detalle = objeto?.detail ?? objeto?.title;
  return typeof detalle === "string" && detalle.trim() !== ""
    ? detalle
    : porDefecto;
}

const texto = (valor: unknown): string =>
  typeof valor === "string" ? valor : "";

function listaDe<T extends string>(
  valor: unknown,
  permitidos: readonly T[],
): T[] {
  if (!Array.isArray(valor)) return [];
  return permitidos.filter((p) => valor.includes(p));
}

function fotosDe(valor: unknown): FotosPublicacion {
  const fotos = crearFotosIniciales();
  if (!Array.isArray(valor)) return fotos;
  for (const item of valor) {
    const foto = comoObjeto(item);
    const orden = foto?.orden;
    const url = foto?.url;
    if (typeof url !== "string" || url === "") continue;
    const slot = SLOTS_FOTO.find((s) => s === orden);
    if (slot === undefined) continue;
    fotos[slot] = {
      estado: "subida",
      url,
      archivo: {
        uri: url,
        nombre: `foto-${slot}`,
        mimeType: "image/jpeg",
        tamanoBytes: null,
      },
    };
  }
  return fotos;
}

/**
 * Convierte el detalle de un anuncio propio en el borrador de los 3 pasos.
 * Devuelve `null` si faltan datos o la categoría no es Carta ni Videojuego
 * (el flujo de publicar solo cubre esas dos).
 */
export function aPublicacionParaEditar(
  data: unknown,
): PublicacionParaEditar | null {
  const d = comoObjeto(data);
  const categoria = comoObjeto(d?.categoria);
  if (!d || !categoria) return null;
  const id = d.id;
  const categoriaId = categoria.id;
  if (typeof id !== "string" || typeof categoriaId !== "number") return null;

  const base = crearBorradorInicial();
  const modalidad = MODALIDADES.find((m) => m === d.modalidad) ?? null;
  const precio = typeof d.precio === "number" ? String(d.precio) : "";
  const costo = typeof d.costoEnvio === "number" ? d.costoEnvio : 0;
  const paso3 = {
    modalidad,
    precio,
    metodosPago: listaDe(d.metodosPago, METODOS_PAGO),
    tipoEntrega: listaDe(d.tipoEntrega, TIPOS_ENTREGA),
    ciudad: texto(d.ciudad),
    costoEnvio: costo > 0 ? String(costo) : "",
    descripcion: texto(d.descripcion),
  };
  const comun = {
    edicion: { id, categoriaId },
  };
  const fotos = fotosDe(d.fotos);
  const nombre = texto(d.titulo);
  const condicionId = texto(d.condicionDeclarada) || null;

  const tcg = comoObjeto(d.detalleTcg);
  if (categoria.tipo === "Carta" && tcg) {
    return {
      ...comun,
      borrador: {
        ...base,
        categoria: "carta",
        carta: {
          nombre,
          juegoId: String(tcg.juegoId ?? ""),
          setEdicion: texto(tcg.setEdicion),
          idiomaId: texto(tcg.idioma) || null,
          condicionId,
          graduada: tcg.graduada === true,
        },
        fotos,
        paso3,
      },
    };
  }

  const videojuego = comoObjeto(d.detalleVideojuego);
  if (categoria.tipo === "Videojuego" && videojuego) {
    return {
      ...comun,
      borrador: {
        ...base,
        categoria: "videojuego",
        videojuego: {
          nombre,
          plataformaId: String(videojuego.plataformaId ?? ""),
          regionId: texto(videojuego.region) || null,
          contenidoId: texto(videojuego.contenidoCaja) || null,
          condicionId,
        },
        fotos,
        paso3,
      },
    };
  }
  return null;
}
