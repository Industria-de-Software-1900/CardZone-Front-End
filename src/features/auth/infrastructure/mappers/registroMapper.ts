import type { Ciudad } from "../../domain/entities/Ciudad";
import type {
  CampoRegistro,
  CuentaCreada,
  ErroresRegistro,
  NuevaCuenta,
} from "../../domain/entities/Registro";
import type { ProblemDetailsDto, RegistroRequestDto } from "../dto/RegistroDto";

/** Dominio -> API. Todo cambio del contrato con el back se hace aquí y en ningún otro lugar. */
export const aRegistroRequest = (cuenta: NuevaCuenta): RegistroRequestDto => ({
  usuario: cuenta.usuario,
  correo: cuenta.correo,
  contrasena: cuenta.contrasena,
  // El DTO actual recibe un texto. Si el back pasa a recibir el id, cambiar solo esta línea.
  ciudad: cuenta.ciudad.nombre,
  telefono: cuenta.telefono,
});

/** API -> dominio. Devuelve undefined si la respuesta no trae un id válido. */
export const aCuentaCreada = (data: unknown): CuentaCreada | undefined => {
  if (typeof data !== "object" || data === null) return undefined;
  const crudo = data as Record<string, unknown>;
  const id = crudo.id ?? crudo.Id;
  return typeof id === "string" && id.length > 0 ? { id } : undefined;
};

const sinAcentos = (texto: string): string =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const CLAVE_A_CAMPO: Record<string, CampoRegistro> = {
  usuario: "usuario",
  nombreusuario: "usuario",
  username: "usuario",
  correo: "correo",
  email: "correo",
  telefono: "telefono",
  ciudad: "ciudad",
  contrasena: "contrasena", // también cubre «contraseña»
  password: "contrasena",
};

const campoDesdeClave = (clave: string): CampoRegistro | undefined =>
  CLAVE_A_CAMPO[sinAcentos(clave).replace(/[^a-z]/g, "")];

const comoProblema = (data: unknown): ProblemDetailsDto =>
  typeof data === "object" && data !== null ? (data as ProblemDetailsDto) : {};

/** Errores por campo que vienen en ProblemDetails.errors (400 de validación del back). */
export const erroresDeProblema = (data: unknown): ErroresRegistro => {
  const { errors } = comoProblema(data);
  const resultado: ErroresRegistro = {};
  if (typeof errors !== "object" || errors === null) return resultado;

  for (const [clave, valor] of Object.entries(errors)) {
    const campo = campoDesdeClave(clave);
    const mensaje = Array.isArray(valor) ? valor[0] : valor;
    if (campo && typeof mensaje === "string" && mensaje.length > 0)
      resultado[campo] = mensaje;
  }
  return resultado;
};

const MENSAJE_CONFLICTO = {
  usuario: "Este nombre de usuario ya está en uso",
  correo: "Este correo ya está registrado",
  telefono: "Este teléfono ya está registrado",
} as const;

/**
 * 409: indica qué campo está repetido.
 * 1) Lo ideal: el back manda ProblemDetails.errors con el campo (se usa tal cual).
 * 2) Alternativa: se busca el nombre del campo en title o detail.
 * Si no se puede saber cuál es, devuelve {} y la UI muestra un mensaje general.
 */
export const erroresDeConflicto = (data: unknown): ErroresRegistro => {
  const estructurados = erroresDeProblema(data);
  if (Object.keys(estructurados).length > 0) return estructurados;

  const { title, detail } = comoProblema(data);
  const texto = sinAcentos(`${title ?? ""} ${detail ?? ""}`);
  const resultado: ErroresRegistro = {};
  for (const campo of ["usuario", "correo", "telefono"] as const) {
    if (texto.includes(campo)) resultado[campo] = MENSAJE_CONFLICTO[campo];
  }
  return resultado;
};

export const detalleDeProblema = (data: unknown): string | undefined =>
  comoProblema(data).detail;

/** API -> dominio para el catálogo de ciudades. Descarta elementos mal formados. */
export const aCiudades = (data: unknown): Ciudad[] => {
  if (!Array.isArray(data)) return [];
  const ciudades: Ciudad[] = [];
  for (const item of data) {
    if (typeof item !== "object" || item === null) continue;
    const { id, nombre, departamento } = item as Record<string, unknown>;
    if (typeof id === "string" && typeof nombre === "string") {
      ciudades.push({
        id,
        nombre,
        departamento: typeof departamento === "string" ? departamento : "",
      });
    }
  }
  return ciudades;
};
