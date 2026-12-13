/** HU-15.5: precios configurables (destacados y planes) editables por el administrador. */

export type EstadoPrecio = "Programado" | "Vigente" | "Anterior";

export interface RegistroPrecio {
  monto: number;
  vigenteDesde: Date;
  /** Id del administrador que lo creó; null en los precios iniciales. */
  creadoPor: string | null;
  estado: EstadoPrecio;
}

export interface PrecioConfigurable {
  clave: string;
  moneda: string;
  /** null si la clave solo tiene precios programados a futuro. */
  vigente: RegistroPrecio | null;
  /** Del más reciente al más antiguo. */
  historial: RegistroPrecio[];
}

export interface CambioPrecio {
  clave: string;
  monto: number;
  /** null = aplica al instante (hoy). */
  vigenteDesde: Date | null;
}

export type PrecioFallo =
  | { tipo: "red" }
  | { tipo: "servidor" }
  | { tipo: "sesion" }
  | { tipo: "sin-permiso" }
  | { tipo: "rechazado"; mensaje: string };

export function mensajePrecioFallo(f: PrecioFallo): string {
  switch (f.tipo) {
    case "red":
      return "No hay conexión. Revisa tu internet e inténtalo de nuevo.";
    case "sesion":
      return "Tu sesión expiró. Inicia sesión de nuevo.";
    case "sin-permiso":
      return "Solo los administradores pueden gestionar los precios.";
    case "rechazado":
      return f.mensaje;
    default:
      return "Ocurrió un error en el servidor. Inténtalo más tarde.";
  }
}

const UNIDADES: Record<string, [string, string]> = {
  d: ["día", "días"],
  s: ["semana", "semanas"],
  m: ["mes", "meses"],
};

const capitalizar = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/**
 * Nombre legible de una clave del backend:
 * "destacado.3d" → "Destacado 3 días", "plan.premium.mensual" → "Plan premium mensual".
 */
export function nombrePrecio(clave: string): string {
  const partes = clave.split(/[._-]+/).filter(Boolean);
  if (partes.length === 0) return clave;
  const texto = partes.map((p) => {
    const duracion = /^(\d+)([dsm])$/i.exec(p);
    if (!duracion) return p.toLowerCase();
    const n = Number(duracion[1]);
    const [uno, varios] = UNIDADES[duracion[2].toLowerCase()];
    return `${n} ${n === 1 ? uno : varios}`;
  });
  return capitalizar(texto.join(" "));
}

/** Monto escrito por el administrador: acepta "1,250.50" o "1250.5". */
export function parsearMontoPrecio(texto: string): number | null {
  const limpio = texto.replace(/[\sL,]/gi, "").replace(/^\./, "0.");
  if (!/^\d{1,10}(\.\d{1,2})?$/.test(limpio)) return null;
  return Number(limpio);
}

const dosDigitos = (n: number) => String(n).padStart(2, "0");

/** "2026-12-20" en hora local (para el campo de fecha). */
export function fechaISO(fecha: Date): string {
  return `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(fecha.getDate())}`;
}

/** "20/12/2026". */
export function formatearFecha(fecha: Date): string {
  return `${dosDigitos(fecha.getDate())}/${dosDigitos(fecha.getMonth() + 1)}/${fecha.getFullYear()}`;
}

/** Lee "AAAA-MM-DD" como medianoche local; null si no es una fecha real. */
export function parsearFecha(texto: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto.trim());
  if (!m) return null;
  const fecha = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return fechaISO(fecha) === texto.trim() ? fecha : null;
}

export interface ErroresCambioPrecio {
  monto?: string;
  fecha?: string;
}

/**
 * Valida el formulario. La fecha no puede ser pasada (el historial no se reescribe);
 * si es hoy, el precio aplica al instante (vigenteDesde = null).
 */
export function validarCambioPrecio(
  clave: string,
  montoTexto: string,
  fechaTexto: string,
  hoy: Date,
): { cambio: CambioPrecio | null; errores: ErroresCambioPrecio } {
  const errores: ErroresCambioPrecio = {};
  const monto = parsearMontoPrecio(montoTexto);
  if (!montoTexto.trim()) errores.monto = "Ingresa el monto";
  else if (monto === null)
    errores.monto = "Monto no válido: hasta 10 enteros y 2 decimales";
  else if (monto <= 0) errores.monto = "El monto debe ser mayor a 0";

  const fecha = parsearFecha(fechaTexto);
  const hoyISO = fechaISO(hoy);
  if (!fecha) errores.fecha = "Usa el formato AAAA-MM-DD";
  else if (fechaISO(fecha) < hoyISO)
    errores.fecha = "La fecha no puede ser anterior a hoy";

  if (errores.monto || errores.fecha || monto === null || !fecha)
    return { cambio: null, errores };
  return {
    cambio: {
      clave,
      monto,
      vigenteDesde: fechaISO(fecha) === hoyISO ? null : fecha,
    },
    errores,
  };
}

/** El precio programado más próximo (el backend lo marca como Programado). */
export function proximoCambio(p: PrecioConfigurable): RegistroPrecio | null {
  const programados = p.historial.filter((r) => r.estado === "Programado");
  if (programados.length === 0) return null;
  return programados.reduce((a, b) =>
    a.vigenteDesde <= b.vigenteDesde ? a : b,
  );
}
