import type {
  AnuncioPerfil,
  Canal,
  CodigoEnviado,
  EstadoContacto,
  PerfilPublico,
} from "../domain/Cuenta";

/** Mappers tolerantes: aceptan camelCase o PascalCase y descartan respuestas sin id. */
type Json = Record<string, unknown>;

const obj = (v: unknown): Json | null =>
  typeof v === "object" && v !== null ? (v as Json) : null;

function campo(o: Json, nombre: string): unknown {
  return o[nombre] ?? o[nombre[0].toUpperCase() + nombre.slice(1)];
}
const texto = (o: Json, n: string): string | null => {
  const v = campo(o, n);
  return typeof v === "string" && v.trim() ? v : null;
};
const numero = (o: Json, n: string): number | null => {
  const v = campo(o, n);
  const x = typeof v === "string" ? Number(v) : v;
  return typeof x === "number" && Number.isFinite(x) ? x : null;
};
const bool = (o: Json, n: string): boolean => campo(o, n) === true;

export function aEstadoContacto(data: unknown): EstadoContacto | null {
  const o = obj(data);
  if (!o) return null;
  return {
    correo: texto(o, "emailEnmascarado") ?? "",
    correoVerificado: bool(o, "correoVerificado"),
    telefono: texto(o, "telefonoEnmascarado"),
    telefonoVerificado: bool(o, "telefonoVerificado"),
    puedePublicarYComprar: bool(o, "puedePublicarYComprar"),
  };
}

export function aConfirmacion(
  data: unknown,
): Omit<EstadoContacto, "correo" | "telefono"> | null {
  const o = obj(data);
  if (!o) return null;
  return {
    correoVerificado: bool(o, "correoVerificado"),
    telefonoVerificado: bool(o, "telefonoVerificado"),
    puedePublicarYComprar: bool(o, "puedePublicarYComprar"),
  };
}

export function aCodigoEnviado(
  data: unknown,
  canal: Canal,
): CodigoEnviado | null {
  const o = obj(data);
  if (!o) return null;
  return {
    canal,
    destino: texto(o, "destinoEnmascarado") ?? "",
    reintentoEnSegundos: numero(o, "reintentoDisponibleEnSegundos") ?? 60,
  };
}

function aAnuncio(data: unknown): AnuncioPerfil | null {
  const o = obj(data);
  const id = o && texto(o, "id");
  if (!o || !id) return null;
  return {
    id,
    titulo: texto(o, "titulo") ?? "",
    precio: numero(o, "precio"),
    condicion:
      texto(o, "condicionVerificada") ?? texto(o, "condicionDeclarada") ?? "",
    fotoUrl: texto(o, "fotoPortadaUrl"),
  };
}

export function aPerfilPublico(data: unknown): PerfilPublico | null {
  const o = obj(data);
  const id = o && texto(o, "id");
  if (!o || !id) return null;
  const fecha = texto(o, "fechaRegistro");
  const registro = fecha ? new Date(fecha) : null;
  const anuncios = campo(o, "anunciosActivos");
  return {
    id,
    nombreUsuario: texto(o, "nombreUsuario") ?? "",
    fotoUrl: texto(o, "fotoUrl"),
    ciudad: texto(o, "ciudad") ?? "",
    descripcion: texto(o, "descripcion") ?? "",
    plan: texto(o, "plan") ?? "",
    fechaRegistro:
      registro && !Number.isNaN(registro.getTime()) ? registro : null,
    calificacion: numero(o, "promedioVendedor"),
    calificacionComprador: numero(o, "promedioComprador"),
    ventasCompletadas: numero(o, "ventasCompletadas") ?? 0,
    anuncios: Array.isArray(anuncios)
      ? anuncios.map(aAnuncio).filter((a): a is AnuncioPerfil => a !== null)
      : [],
  };
}
