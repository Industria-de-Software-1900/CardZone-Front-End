import type {
  AnuncioConversacion,
  BloqueoConversacion,
  Conversacion,
  Interlocutor,
  ResumenConversacion,
} from "../../domain/entities/Conversacion";
import type { Mensaje } from "../../domain/entities/Mensaje";
import type {
  AnuncioDto,
  ConversacionDto,
  InterlocutorDto,
  MensajeDto,
} from "../dto/MensajesDto";

const texto = (v: unknown): string | null =>
  typeof v === "string" && v !== "" ? v : null;

const numero = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) ? v : null;

export function comoObjeto<T>(valor: unknown): T | null {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor)
    ? (valor as T)
    : null;
}

function aAnuncio(dto: AnuncioDto | undefined): AnuncioConversacion | null {
  const id = texto(dto?.id);
  if (!dto || !id) return null;
  return {
    id,
    titulo: texto(dto.titulo) ?? "Anuncio",
    fotoUrl: texto(dto.fotoUrl),
    precio: numero(dto.precio),
  };
}

function aInterlocutor(dto: InterlocutorDto | undefined): Interlocutor | null {
  const id = texto(dto?.id);
  if (!dto || !id) return null;
  return { id, nombre: texto(dto.nombreUsuario) ?? "Usuario" };
}

export function aResumenConversacion(
  data: unknown,
): ResumenConversacion | null {
  const dto = comoObjeto<ConversacionDto>(data);
  const id = texto(dto?.id);
  const anuncio = aAnuncio(dto?.publicacion);
  const interlocutor = aInterlocutor(dto?.interlocutor);
  if (!dto || !id || !anuncio || !interlocutor) return null;
  const ultimo = dto.ultimoMensaje;
  const noLeidos = numero(dto.noLeidos);
  return {
    id,
    anuncio,
    interlocutor,
    ultimoMensaje: ultimo
      ? (texto(ultimo.texto) ?? (ultimo.tieneFoto === true ? "📷 Foto" : null))
      : null,
    ultimoMensajeEn: ultimo ? texto(ultimo.enviadoEn) : null,
    noLeidos: noLeidos !== null && noLeidos > 0 ? Math.floor(noLeidos) : 0,
  };
}

export function aListaConversaciones(
  data: unknown,
): ResumenConversacion[] | null {
  if (!Array.isArray(data)) return null;
  return data
    .map(aResumenConversacion)
    .filter((c): c is ResumenConversacion => c !== null);
}

export function aBloqueo(dto: ConversacionDto | null): BloqueoConversacion {
  if (dto?.bloqueadoPorMi === true) return "yo";
  if (dto?.bloqueadoPorOtro === true) return "otro";
  return "ninguno";
}

export function aConversacion(data: unknown): Conversacion | null {
  const resumen = aResumenConversacion(data);
  return resumen
    ? {
        id: resumen.id,
        anuncio: resumen.anuncio,
        interlocutor: resumen.interlocutor,
        bloqueo: aBloqueo(comoObjeto<ConversacionDto>(data)),
      }
    : null;
}

/** `miId` es el usuario de la sesión: el mensaje es propio si lo escribió él. */
export function aMensaje(data: unknown, miId: string | null): Mensaje | null {
  const dto = comoObjeto<MensajeDto>(data);
  const id = texto(dto?.id);
  const conversacionId = texto(dto?.conversacionId);
  const enviadoEn = texto(dto?.enviadoEn);
  if (!dto || !id || !conversacionId || !enviadoEn) return null;
  return {
    id,
    conversacionId,
    esMio: miId !== null && texto(dto.autorId) === miId,
    texto: texto(dto.texto),
    fotoUrl: texto(dto.fotoUrl),
    ofertaId: texto(dto.ofertaId),
    marcadoRiesgo: dto.marcadoRiesgo === true,
    enviadoEn,
    estado: "enviado",
  };
}

export function aListaMensajes(
  data: unknown,
  miId: string | null,
): Mensaje[] | null {
  if (!Array.isArray(data)) return null;
  return data
    .map((m) => aMensaje(m, miId))
    .filter((m): m is Mensaje => m !== null);
}

/** `detail` o `title` de un `ProblemDetails`; si no hay, el texto por defecto. */
export function mensajeDeProblema(data: unknown, porDefecto: string): string {
  const objeto = comoObjeto<Record<string, unknown>>(data);
  const detalle = objeto?.detail ?? objeto?.title;
  return typeof detalle === "string" && detalle.trim() !== ""
    ? detalle
    : porDefecto;
}
