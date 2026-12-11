import { HttpClient, NetworkError } from "../../../core/http/HttpClient";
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

interface ProblemDetails {
  detail?: unknown;
  title?: unknown;
  /** `ValidationProblemDetails`: `{ "Archivos[0]": ["frente.jpg: formato no permitido"] }`. */
  errors?: Record<string, unknown>;
}

/** El `detail` del backend es genérico; el motivo real viene en `errors`. */
function mensajeDelServidor(
  data: ProblemDetails | undefined,
): string | undefined {
  for (const mensajes of Object.values(data?.errors ?? {})) {
    if (Array.isArray(mensajes)) {
      const primero = mensajes.find(
        (m): m is string => typeof m === "string" && m.length > 0,
      );
      if (primero) return primero;
    }
  }
  const detalle = data?.detail;
  return typeof detalle === "string" && detalle.length > 0
    ? detalle
    : undefined;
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
        body: crearFormulario(archivo),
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

function crearFormulario(archivo: ArchivoFoto): FormData {
  const formulario = new FormData();
  if (archivo.archivoWeb) {
    formulario.append(CAMPO_ARCHIVO, archivo.archivoWeb, archivo.nombre);
  } else {
    // En React Native, FormData acepta { uri, name, type } y lee el archivo del disco.
    formulario.append(CAMPO_ARCHIVO, {
      uri: archivo.uri,
      name: archivo.nombre,
      type: archivo.mimeType,
    } as unknown as Blob);
  }
  return formulario;
}
