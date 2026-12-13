import type {
  AlertaBusqueda,
  CondicionAlerta,
  OpcionesAlerta,
  TipoCategoriaAlerta,
} from "../../domain/entities/Alerta";
import type { ErroresAlerta } from "../../domain/validation/reglasAlerta";

function objeto(valor: unknown): Record<string, unknown> | null {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor)
    ? (valor as Record<string, unknown>)
    : null;
}

const texto = (valor: unknown): string | null =>
  typeof valor === "string" && valor.trim() !== "" ? valor : null;

export function aAlerta(dto: unknown): AlertaBusqueda | null {
  const d = objeto(dto);
  if (!d || typeof d.id !== "string" || d.id === "") return null;
  return {
    id: d.id,
    texto: texto(d.texto),
    categoria: texto(d.categoria),
    condicion: Array.isArray(d.condicion)
      ? d.condicion.filter((c): c is string => typeof c === "string")
      : [],
    ciudad: texto(d.ciudad),
    precioMaximo: typeof d.precioMaximo === "number" ? d.precioMaximo : null,
    activa: d.activa === true,
    creadoEn: typeof d.creadoEn === "string" ? d.creadoEn : "",
  };
}

export function aAlertas(dto: unknown): AlertaBusqueda[] | null {
  if (!Array.isArray(dto)) return null;
  const alertas: AlertaBusqueda[] = [];
  for (const item of dto) {
    const alerta = aAlerta(item);
    if (alerta) alertas.push(alerta);
  }
  return alertas;
}

const tipoCategoria = (valor: unknown): TipoCategoriaAlerta | null => {
  const t = typeof valor === "string" ? valor.toLowerCase() : "";
  if (t === "carta") return "carta";
  if (t === "videojuego") return "videojuego";
  return null;
};

function condiciones(valor: unknown): CondicionAlerta[] {
  if (!Array.isArray(valor)) return [];
  const lista: CondicionAlerta[] = [];
  for (const item of valor) {
    const c = objeto(item);
    const codigo = texto(c?.codigo);
    if (codigo) lista.push({ codigo, nombre: texto(c?.nombre) ?? codigo });
  }
  return lista;
}

/** `CatalogosPublicacionResponse` → categorías y guía de condiciones. */
export function aOpcionesAlerta(dto: unknown): OpcionesAlerta | null {
  const d = objeto(dto);
  if (!d) return null;
  const categorias: OpcionesAlerta["categorias"] = [];
  if (Array.isArray(d.categorias)) {
    for (const item of d.categorias) {
      const c = objeto(item);
      const codigo = texto(c?.codigo);
      if (!c || !codigo) continue;
      categorias.push({
        id: c.id === undefined || c.id === null ? codigo : String(c.id),
        codigo,
        nombre: texto(c.nombre) ?? codigo,
        tipo: tipoCategoria(c.tipo),
      });
    }
  }
  const guia = objeto(d.guiaCondiciones) ?? {};
  const porTipo: OpcionesAlerta["condiciones"] = { carta: [], videojuego: [] };
  for (const [clave, lista] of Object.entries(guia)) {
    const tipo = tipoCategoria(clave);
    if (tipo) porTipo[tipo] = condiciones(lista);
  }
  return { categorias, condiciones: porTipo };
}

const CAMPO_POR_CLAVE: Record<string, keyof ErroresAlerta> = {
  alerta: "general",
  texto: "texto",
  categoria: "condicion",
  condicion: "condicion",
  ciudad: "ciudad",
  preciomaximo: "precioMaximo",
};

/** `ValidationProblemDetails` → errores por campo del formulario. */
export function aErroresDeAlerta(data: unknown): ErroresAlerta {
  const errors = objeto(objeto(data)?.errors);
  const resultado: ErroresAlerta = {};
  if (!errors) return resultado;
  for (const [clave, mensajes] of Object.entries(errors)) {
    const campo = CAMPO_POR_CLAVE[clave.toLowerCase().split(/[.[]/)[0] ?? ""];
    const mensaje = Array.isArray(mensajes)
      ? mensajes.find((m): m is string => typeof m === "string" && m !== "")
      : undefined;
    if (mensaje) resultado[campo ?? "general"] ??= mensaje;
  }
  return resultado;
}

/** `detail` o `title` de un `ProblemDetails`. */
export function mensajeDeProblema(data: unknown, porDefecto: string): string {
  const o = objeto(data);
  const detalle = o?.detail ?? o?.title;
  return typeof detalle === "string" && detalle.trim() !== ""
    ? detalle
    : porDefecto;
}
