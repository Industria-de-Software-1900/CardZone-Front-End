import { HttpClient, NetworkError } from "../../../core/http/HttpClient";
import { fail, ok, type Result } from "../../../core/result/Result";
import type { NuevaPublicacion } from "../domain/entities/NuevaPublicacion";
import type { PublicarFallo } from "../domain/errors/PublicarFallo";
import type { CrearPublicacionRespuestaDto } from "./dto/PublicacionDto";
import type { PublicacionRepository } from "../domain/repositories/PublicacionRepository";
import {
  aCrearPublicacionDto,
  aErroresDeCampo,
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
}
