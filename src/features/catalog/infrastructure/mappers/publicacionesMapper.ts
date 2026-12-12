import type {
  OpcionesFiltro,
  Opcion,
} from "../../domain/entities/OpcionesFiltro";
import type {
  DetallePublicacion,
  Modalidad,
  Pagina,
  SeccionPortada,
  TarjetaPublicacion,
  TipoCategoria,
} from "../../domain/entities/Publicacion";

/**
 * Adaptadores API -> Dominio. El backend (ASP.NET) responde en camelCase.
 * Los datos incompletos se descartan en vez de romper la pantalla.
 */
type Obj = Record<string, unknown>;

const obj = (v: unknown): Obj | null =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as Obj) : null;
const lista = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const txt = (v: unknown): string | null =>
  typeof v === "string" && v.trim() ? v.trim() : null;
const id = (v: unknown): string | null =>
  typeof v === "number" ? String(v) : txt(v);
const num = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) ? v : null;
const textos = (v: unknown): string[] =>
  lista(v)
    .map(txt)
    .filter((s): s is string => s !== null);

function compactar<T>(items: unknown[], mapear: (v: unknown) => T | null): T[] {
  const salida: T[] = [];
  for (const item of items) {
    const m = mapear(item);
    if (m !== null) salida.push(m);
  }
  return salida;
}

const MODALIDADES: readonly Modalidad[] = ["Venta", "Trade", "VentaTrade"];
const modalidad = (v: unknown): Modalidad =>
  MODALIDADES.find((m) => m === v) ?? "Venta";

export function tipoCategoria(v: unknown): TipoCategoria | null {
  const t = txt(v)?.toLowerCase() ?? "";
  if (t.includes("carta") || t.includes("tcg")) return "carta";
  if (t.includes("videojuego")) return "videojuego";
  return null;
}

/** TarjetaPublicacionDto (portada). */
export function aTarjeta(v: unknown): TarjetaPublicacion | null {
  const o = obj(v);
  const pid = id(o?.id);
  const titulo = txt(o?.titulo);
  if (!o || !pid || !titulo) return null;
  return {
    id: pid,
    titulo,
    precio: num(o.precio),
    modalidad: modalidad(o.modalidad),
    fotoUrl: txt(o.fotoUrl),
    condicion: txt(o.condicion) ?? "",
    verificada: o.verificada === true,
    ciudad: txt(o.ciudad) ?? "",
  };
}

/** ResultadoBusquedaDto y PublicacionSimilarDto: condición declarada/verificada por separado. */
export function aTarjetaConCondiciones(v: unknown): TarjetaPublicacion | null {
  const o = obj(v);
  if (!o) return null;
  const verificada = txt(o.condicionVerificada);
  return aTarjeta({
    ...o,
    fotoUrl: o.fotoPrincipal ?? o.fotoPortadaUrl ?? o.fotoUrl,
    condicion: verificada ?? o.condicionDeclarada,
    verificada: verificada !== null,
  });
}

export function aPortada(data: unknown): SeccionPortada[] | null {
  const raiz = obj(data);
  if (!raiz || !Array.isArray(raiz.secciones)) return null;
  return compactar(raiz.secciones, (s) => {
    const o = obj(s);
    const clave = txt(o?.clave);
    if (!o || !clave) return null;
    return {
      clave,
      titulo: txt(o.titulo) ?? clave,
      publicaciones: compactar(lista(o.publicaciones), aTarjeta),
    };
  });
}

export function aPaginaResultados(
  data: unknown,
): Pagina<TarjetaPublicacion> | null {
  const o = obj(data);
  if (!o || !Array.isArray(o.items)) return null;
  return {
    items: compactar(o.items, aTarjetaConCondiciones),
    pagina: num(o.pagina) ?? 1,
    tamanoPagina: num(o.tamanoPagina) ?? o.items.length,
    total: num(o.total) ?? o.items.length,
  };
}

export function aSimilares(data: unknown): TarjetaPublicacion[] {
  return compactar(lista(data), aTarjetaConCondiciones);
}

export function aDetalle(data: unknown): DetallePublicacion | null {
  const o = obj(data);
  const pid = id(o?.id);
  const titulo = txt(o?.titulo);
  const vendedor = obj(o?.vendedor);
  const vendedorId = id(vendedor?.id);
  if (!o || !pid || !titulo || !vendedor || !vendedorId) return null;

  const categoria = obj(o.categoria);
  const tcg = obj(o.detalleTcg);
  const vj = obj(o.detalleVideojuego);

  const fotos = compactar(lista(o.fotos), (f) => {
    const fo = obj(f);
    const url = txt(fo?.url);
    return fo && url
      ? {
          id: id(fo.id) ?? url,
          url,
          orden: num(fo.orden) ?? 99,
          esReverso: fo.esReverso === true,
        }
      : null;
  })
    .sort((a, b) => a.orden - b.orden)
    .map(({ id: fid, url, esReverso }) => ({ id: fid, url, esReverso }));

  return {
    id: pid,
    titulo,
    descripcion: txt(o.descripcion),
    estado: txt(o.estado) ?? "Activa",
    categoria: {
      id: id(categoria?.id) ?? "",
      nombre: txt(categoria?.nombre) ?? "",
      tipo: tipoCategoria(categoria?.tipo),
    },
    condicionDeclarada: txt(o.condicionDeclarada) ?? "",
    condicionVerificada: txt(o.condicionVerificada),
    precio: num(o.precio),
    modalidad: modalidad(o.modalidad),
    metodosPago: textos(o.metodosPago),
    tipoEntrega: textos(o.tipoEntrega),
    costoEnvio: num(o.costoEnvio) ?? 0,
    ciudad: txt(o.ciudad) ?? "",
    fotos,
    carta: tcg
      ? {
          juego: txt(tcg.juego) ?? "",
          setEdicion: txt(tcg.setEdicion) ?? "",
          numeroCarta: txt(tcg.numeroCarta),
          idioma: txt(tcg.idioma) ?? "",
          graduada: tcg.graduada === true,
        }
      : null,
    videojuego: vj
      ? {
          plataforma: txt(vj.plataforma) ?? "",
          region: txt(vj.region) ?? "",
          contenidoCaja: txt(vj.contenidoCaja),
        }
      : null,
    vendedor: {
      id: vendedorId,
      nombreUsuario: txt(vendedor.nombreUsuario) ?? "Vendedor",
      fotoUrl: txt(vendedor.fotoUrl),
      calificacion: num(vendedor.calificacion),
      ventasCompletadas: num(vendedor.ventasCompletadas) ?? 0,
    },
  };
}

const aOpcion = (v: unknown): Opcion | null => {
  const o = obj(v);
  const oid = id(o?.id) ?? id(o?.codigo);
  return oid ? { id: oid, etiqueta: txt(o?.nombre) ?? oid } : null;
};

/** CatalogosPublicacionResponse -> opciones del panel de filtros. */
export function aOpcionesFiltro(data: unknown): OpcionesFiltro | null {
  const o = obj(data);
  if (!o) return null;

  const condiciones: OpcionesFiltro["condiciones"] = {
    carta: [],
    videojuego: [],
  };
  for (const [clave, items] of Object.entries(obj(o.guiaCondiciones) ?? {})) {
    const tipo = tipoCategoria(clave);
    if (!tipo) continue;
    condiciones[tipo] = compactar(lista(items), (c) => {
      const co = obj(c);
      const codigo = txt(co?.codigo);
      return codigo
        ? { id: codigo, etiqueta: `${txt(co?.nombre) ?? codigo} (${codigo})` }
        : null;
    });
  }

  return {
    categorias: compactar(lista(o.categorias), (c) => {
      const op = aOpcion(c);
      return op ? { ...op, tipo: tipoCategoria(obj(c)?.tipo) } : null;
    }),
    juegos: compactar(lista(o.juegos), aOpcion),
    plataformas: compactar(lista(o.plataformas), aOpcion),
    condiciones,
  };
}
