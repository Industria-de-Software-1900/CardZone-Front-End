import { HttpClient, NetworkError } from "../../../core/http/HttpClient";
import { formularioConArchivo } from "../../../core/http/formulario";
import {
  mensajeDelServidor,
  type ProblemDetails,
} from "../../../core/http/problemDetails";
import { fail, ok, type Result } from "../../../core/result/Result";
import type { ArchivoFoto } from "../domain/entities/FotoPublicacion";
import type {
  FotoPublicacionRepository,
  SubidaFotoFallo,
} from "../domain/repositories/FotoPublicacionRepository";

/**
 * Endpoint de subida de fotos de publicación (multipart). El backend lee la lista de
 * archivos del campo `archivos` y responde `{ fotos: [{ orden, url }] }` en el mismo orden.
 */
export const RUTA_FOTOS_PUBLICACION = "/api/v1/publicaciones/fotos";
export const CAMPO_ARCHIVO = "archivos";

/** Las fotos pesan más que un JSON: se da más margen que el timeout por defecto. */
const TIMEOUT_SUBIDA_MS = 60_000;

const MENSAJE_RECHAZO = "El servidor rechazó la imagen. Prueba con otra foto.";

interface RespuestaSubida {
  fotos?: { orden?: unknown; url?: unknown }[];
}

export class HttpFotoPublicacionRepository implements FotoPublicacionRepository {
  constructor(private readonly http: HttpClient) {}

  async subir(archivo: ArchivoFoto): Promise<Result<string, SubidaFotoFallo>> {
    try {
      const { status, data } = await this.http.send<
        RespuestaSubida & ProblemDetails
      >({
        method: "POST",
        path: RUTA_FOTOS_PUBLICACION,
        body: formularioConArchivo(CAMPO_ARCHIVO, archivo),
        timeoutMs: TIMEOUT_SUBIDA_MS,
      });

      if (status === 200 || status === 201) {
        const url = data?.fotos?.[0]?.url;
        return typeof url === "string" && url.length > 0
          ? ok(url)
          : fail({ tipo: "servidor" });
      }

      if ([400, 413, 415, 422].includes(status)) {
        return fail({
          tipo: "rechazada",
          mensaje:
            mensajeDelServidor(data) ??
            (status === 413
              ? "La imagen no puede superar los 5 MB."
              : MENSAJE_RECHAZO),
        });
      }

      return fail({ tipo: "servidor" });
    } catch (error) {
      return fail(
        error instanceof NetworkError ? { tipo: "red" } : { tipo: "servidor" },
      );
    }
  }
}
