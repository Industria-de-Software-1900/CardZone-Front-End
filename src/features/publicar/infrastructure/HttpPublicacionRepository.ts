import { HttpClient, NetworkError } from "../../../core/http/HttpClient";
import { fail, ok, type Result } from "../../../core/result/Result";
import type { NuevaPublicacion } from "../domain/entities/NuevaPublicacion";
import type { PublicacionParaEditar } from "../domain/entities/PublicacionParaEditar";
import type { PublicarFallo } from "../domain/errors/PublicarFallo";
import type { CrearPublicacionRespuestaDto } from "./dto/PublicacionDto";
import type { PublicacionRepository } from "../domain/repositories/PublicacionRepository";
import {
  aCrearPublicacionDto,
  aErroresDeCampo,
  aPublicacionParaEditar,
  mensajeDeProblema,
} from "./mappers/publicacionMapper";

export const RUTA_PUBLICACIONES = "/api/v1/publicaciones";

export class HttpPublicacionRepository implements PublicacionRepository {
  constructor(private readonly http: HttpClient) {}

  async crear(
    publicacion: NuevaPublicacion,
  ): Promise<Result<{ id: string }, PublicarFallo>> {
    try {
      const { status, data } =
        await this.http.send<CrearPublicacionRespuestaDto>({
          method: "POST",
          path: RUTA_PUBLICACIONES,
          body: aCrearPublicacionDto(publicacion),
        });

      if (status === 201 || status === 200) {
        const id = data?.id;
        return typeof id === "string" && id !== ""
          ? ok({ id })
          : fail({
              tipo: "servidor",
              mensaje: "El servidor no devolvió el identificador del anuncio.",
            });
      }
      if (status === 400) {
        const errores = aErroresDeCampo(data);
        return fail(
          errores.length > 0
            ? { tipo: "validacion", errores }
            : {
                tipo: "servidor",
                mensaje: mensajeDeProblema(
                  data,
                  "Revise los datos del anuncio e intente de nuevo.",
                ),
              },
        );
      }
      if (status === 401) return fail({ tipo: "sesion" });
      if (status === 403) {
        return fail({
          tipo: "sinPermiso",
          mensaje: mensajeDeProblema(data, "No tiene permiso para publicar."),
        });
      }
      if (status === 422) {
        return fail({
          tipo: "limite",
          mensaje: mensajeDeProblema(
            data,
            "No puede publicar más anuncios con su plan actual.",
          ),
        });
      }
      return fail({
        tipo: "servidor",
        mensaje: "No se pudo publicar. Intente de nuevo.",
      });
    } catch (error) {
      return fail(
        error instanceof NetworkError
          ? { tipo: "red" }
          : {
              tipo: "servidor",
              mensaje: "No se pudo publicar. Intente de nuevo.",
            },
      );
    }
  }

  async obtenerParaEditar(
    id: string,
  ): Promise<Result<PublicacionParaEditar, PublicarFallo>> {
    try {
      const { status, data } = await this.http.send({
        method: "GET",
        path: `${RUTA_PUBLICACIONES}/${encodeURIComponent(id)}`,
      });
      if (status === 200) {
        const publicacion = aPublicacionParaEditar(data);
        return publicacion
          ? ok(publicacion)
          : fail({
              tipo: "servidor",
              mensaje: "Este anuncio no se puede editar desde la app.",
            });
      }
      return fail(falloDeEstado(status, data, "No se pudo cargar el anuncio."));
    } catch (error) {
      return fail(falloDeExcepcion(error, "No se pudo cargar el anuncio."));
    }
  }

  async editar(
    id: string,
    publicacion: NuevaPublicacion,
  ): Promise<Result<void, PublicarFallo>> {
    try {
      const { status, data } = await this.http.send({
        method: "PUT",
        path: `${RUTA_PUBLICACIONES}/${encodeURIComponent(id)}`,
        body: aCrearPublicacionDto(publicacion),
      });
      if (status === 204 || status === 200) return ok(undefined);
      return fail(
        falloDeEstado(status, data, "No se pudieron guardar los cambios."),
      );
    } catch (error) {
      return fail(
        falloDeExcepcion(error, "No se pudieron guardar los cambios."),
      );
    }
  }
}

function falloDeExcepcion(error: unknown, mensaje: string): PublicarFallo {
  return error instanceof NetworkError
    ? { tipo: "red" }
    : { tipo: "servidor", mensaje };
}

/** Errores HTTP de la edición (los de crear siguen en `crear`). */
function falloDeEstado(
  status: number,
  data: unknown,
  mensaje: string,
): PublicarFallo {
  switch (status) {
    case 400: {
      const errores = aErroresDeCampo(data);
      return errores.length > 0
        ? { tipo: "validacion", errores }
        : {
            tipo: "servidor",
            mensaje: mensajeDeProblema(
              data,
              "Revise los datos del anuncio e intente de nuevo.",
            ),
          };
    }
    case 401:
      return { tipo: "sesion" };
    case 403:
      return {
        tipo: "sinPermiso",
        mensaje: mensajeDeProblema(
          data,
          "No tiene permiso para modificar este anuncio.",
        ),
      };
    case 404:
      return { tipo: "noEncontrada" };
    case 409:
      return { tipo: "conflicto", mensaje: mensajeDeProblema(data, mensaje) };
    case 422:
      return { tipo: "limite", mensaje: mensajeDeProblema(data, mensaje) };
    default:
      return { tipo: "servidor", mensaje };
  }
}
