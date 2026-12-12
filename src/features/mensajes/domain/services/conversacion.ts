import type { Mensaje } from "../entities/Mensaje";

/** Agrega o reemplaza un mensaje (por id) y mantiene el orden por fecha. */
export function integrarMensaje(lista: Mensaje[], nuevo: Mensaje): Mensaje[] {
  const sinRepetido = lista.filter((m) => m.id !== nuevo.id);
  return [...sinRepetido, nuevo].sort((a, b) =>
    a.enviadoEn < b.enviadoEn ? -1 : a.enviadoEn > b.enviadoEn ? 1 : 0,
  );
}

export function totalNoLeidos(conversaciones: { noLeidos: number }[]): number {
  return conversaciones.reduce((suma, c) => suma + c.noLeidos, 0);
}

/** «9+» cuando hay más de 9, como en las insignias de las apps de mensajes. */
export function textoContador(cantidad: number): string {
  return cantidad > 9 ? "9+" : String(cantidad);
}

const MESES = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

function mismoDia(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Hoy: «3:45 p. m.»; ayer: «Ayer»; antes: «11 dic». */
export function formatearHoraConversacion(iso: string, ahora: Date): string {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "";
  if (mismoDia(fecha, ahora)) return formatearHora(fecha);
  const ayer = new Date(ahora);
  ayer.setDate(ahora.getDate() - 1);
  if (mismoDia(fecha, ayer)) return "Ayer";
  return `${fecha.getDate()} ${MESES[fecha.getMonth()]}`;
}

/** Hora dentro de la burbuja: «3:45 p. m.». */
export function formatearHora(fecha: Date): string {
  const horas = fecha.getHours();
  const minutos = String(fecha.getMinutes()).padStart(2, "0");
  const sufijo = horas >= 12 ? "p. m." : "a. m.";
  const hora12 = horas % 12 === 0 ? 12 : horas % 12;
  return `${hora12}:${minutos} ${sufijo}`;
}

export function textoUltimoMensaje(
  ultimo: string | null,
  esFoto = false,
): string {
  if (esFoto) return "📷 Foto";
  return ultimo ?? "Sin mensajes todavía";
}

/** Qué se dibuja en el chat, en orden. */
export type ItemChat =
  | { tipo: "mensaje"; mensaje: Mensaje }
  /** Mensaje de sistema de una oferta: una línea compacta con su texto. */
  | { tipo: "evento"; mensaje: Mensaje }
  /** Tarjeta completa con el estado vigente de la oferta. */
  | { tipo: "oferta"; ofertaId: string };

/**
 * Cada oferta aparece una sola vez como tarjeta, en su mensaje más reciente; los mensajes
 * anteriores de esa oferta quedan como eventos (el historial de la negociación). Una oferta
 * cargada sin mensajes todavía se dibuja al final.
 */
export function itemsDelChat(
  mensajes: Mensaje[],
  ofertasCargadas: ReadonlySet<string>,
): ItemChat[] {
  const ultimo = new Map<string, number>();
  mensajes.forEach((m, i) => {
    if (m.ofertaId) ultimo.set(m.ofertaId, i);
  });
  const items: ItemChat[] = [];
  mensajes.forEach((mensaje, i) => {
    const ofertaId = mensaje.ofertaId;
    if (!ofertaId) {
      items.push({ tipo: "mensaje", mensaje });
      return;
    }
    if (mensaje.texto) items.push({ tipo: "evento", mensaje });
    if (ultimo.get(ofertaId) === i && ofertasCargadas.has(ofertaId)) {
      items.push({ tipo: "oferta", ofertaId });
    }
  });
  ofertasCargadas.forEach((ofertaId) => {
    if (!ultimo.has(ofertaId)) items.push({ tipo: "oferta", ofertaId });
  });
  return items;
}
