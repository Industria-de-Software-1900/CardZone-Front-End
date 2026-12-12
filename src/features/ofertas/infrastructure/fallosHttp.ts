import { NetworkError } from "../../../core/http/HttpClient";
import { mensajeDelServidor } from "../../../core/http/problemDetails";
import {
  MENSAJES_CONFLICTO,
  type CodigoConflictoOferta,
  type OfertasFallo,
} from "../domain/errors/OfertasFallo";

const CODIGOS = Object.keys(MENSAJES_CONFLICTO) as CodigoConflictoOferta[];

function campo(data: unknown, nombre: string): string | undefined {
  if (typeof data !== "object" || data === null) return undefined;
  const valor = (data as Record<string, unknown>)[nombre];
  return typeof valor === "string" && valor !== "" ? valor : undefined;
}

/** 409 → conflicto con su `code`; un código conocido usa el texto de la app. */
function conflicto(data: unknown): OfertasFallo {
  const code = campo(data, "code");
  const codigo: CodigoConflictoOferta =
    code && (CODIGOS as string[]).includes(code)
      ? (code as CodigoConflictoOferta)
      : "Conflicto";
  return {
    tipo: "conflicto",
    codigo,
    mensaje:
      codigo === "Conflicto"
        ? (mensajeDelServidor(data) ?? MENSAJES_CONFLICTO.Conflicto)
        : MENSAJES_CONFLICTO[codigo],
    conversacionId: campo(data, "conversacionId"),
  };
}

/** Estado HTTP no exitoso → fallo del dominio. */
export function falloDeEstado(status: number, data: unknown): OfertasFallo {
  switch (status) {
    case 401:
      return { tipo: "sesion" };
    case 403:
      return { tipo: "sinPermiso" };
    case 404:
      return { tipo: "noEncontrada" };
    case 409:
      return conflicto(data);
    case 400:
    case 422:
      return {
        tipo: "invalido",
        mensaje:
          mensajeDelServidor(data) ??
          "El servidor no aceptó el monto. Revíselo e intente de nuevo.",
      };
    default:
      return { tipo: "servidor" };
  }
}

export function falloDeExcepcion(error: unknown): OfertasFallo {
  return error instanceof NetworkError ? { tipo: "red" } : { tipo: "servidor" };
}
