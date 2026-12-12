import { NetworkError } from "../../../core/http/HttpClient";
import type { MensajesFallo } from "../domain/errors/MensajesFallo";
import { mensajeDeProblema } from "./mappers/mensajesMapper";

/** Estado HTTP no exitoso → fallo del dominio. */
export function falloDeEstado(status: number, data: unknown): MensajesFallo {
  switch (status) {
    case 401:
      return { tipo: "sesion" };
    case 403:
    case 404:
      return { tipo: "noEncontrada" };
    case 400:
    case 413:
    case 415:
    case 422:
      return {
        tipo: "invalido",
        mensaje: mensajeDeProblema(
          data,
          "El servidor no aceptó la solicitud. Intente de nuevo.",
        ),
      };
    default:
      return { tipo: "servidor" };
  }
}

export function falloDeExcepcion(error: unknown): MensajesFallo {
  return error instanceof NetworkError ? { tipo: "red" } : { tipo: "servidor" };
}
