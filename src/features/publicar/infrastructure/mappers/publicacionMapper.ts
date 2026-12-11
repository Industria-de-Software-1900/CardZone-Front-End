import type { NuevaPublicacion } from "../../domain/entities/NuevaPublicacion";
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
