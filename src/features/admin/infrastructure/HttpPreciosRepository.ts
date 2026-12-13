import {
  type HttpClient,
  type HttpRequest,
  NetworkError,
} from "../../../core/http/HttpClient";
import { mensajeDelServidor } from "../../../core/http/problemDetails";
import { fail, ok, type Result } from "../../../core/result/Result";
import type {
  CambioPrecio,
  EstadoPrecio,
  PrecioConfigurable,
  PrecioFallo,
  RegistroPrecio,
} from "../domain/Precio";
import type { PreciosRepository } from "../domain/PreciosRepository";

/** Contrato de [BE] HU-15.5 (AdminPreciosController) y del listado de usuarios admin. */
export const RUTA_PRECIOS = "/api/v1/admin/precios";
export const ROLES_ADMIN = ["Administrador", "Super_Administrador"] as const;
const TAMANO_PAGINA_ADMINS = 50;

type Json = Record<string, unknown>;
const obj = (v: unknown): Json | null =>
  typeof v === "object" && v !== null ? (v as Json) : null;
const campo = (o: Json, n: string) =>
  o[n] ?? o[n[0].toUpperCase() + n.slice(1)];
const texto = (o: Json, n: string) => {
  const v = campo(o, n);
  return typeof v === "string" && v ? v : null;
};

const ESTADOS: EstadoPrecio[] = ["Programado", "Vigente", "Anterior"];

function aRegistro(data: unknown): RegistroPrecio | null {
  const o = obj(data);
  if (!o) return null;
  const monto = Number(campo(o, "monto"));
  const fecha = new Date(texto(o, "vigenteDesde") ?? "");
  if (!Number.isFinite(monto) || Number.isNaN(fecha.getTime())) return null;
  const estado = texto(o, "estado");
  return {
    monto,
    vigenteDesde: fecha,
    creadoPor: texto(o, "creadoPor"),
    estado: ESTADOS.find((e) => e === estado) ?? "Anterior",
  };
}

export function aPrecios(data: unknown): PrecioConfigurable[] | null {
  const lista = obj(data) && campo(obj(data)!, "precios");
  if (!Array.isArray(lista)) return null;
  return lista.flatMap((item) => {
    const o = obj(item);
    const clave = o && texto(o, "clave");
    if (!o || !clave) return [];
    const historial = campo(o, "historial");
    return [
      {
        clave,
        moneda: texto(o, "moneda") ?? "HNL",
        vigente: aRegistro(campo(o, "vigente")),
        historial: (Array.isArray(historial) ? historial : [])
          .map(aRegistro)
          .filter((r): r is RegistroPrecio => r !== null)
          .sort((a, b) => b.vigenteDesde.getTime() - a.vigenteDesde.getTime()),
      },
    ];
  });
}

export class HttpPreciosRepository implements PreciosRepository {
  constructor(private readonly http: HttpClient) {}

  listar() {
    return this.pedir({ method: "GET", path: RUTA_PRECIOS }, aPrecios);
  }

  actualizar(cambio: CambioPrecio) {
    return this.pedir(
      {
        method: "PUT",
        path: `${RUTA_PRECIOS}/${encodeURIComponent(cambio.clave)}`,
        body: {
          monto: cambio.monto,
          vigenteDesde: cambio.vigenteDesde?.toISOString() ?? null,
        },
      },
      (d) => ({
        programado: obj(d) ? campo(obj(d)!, "programado") === true : false,
      }),
    );
  }

  /** Une los administradores y super administradores; si falla, el historial muestra un genérico. */
  async nombresAdministradores(): Promise<
    Result<Record<string, string>, PrecioFallo>
  > {
    const nombres: Record<string, string> = {};
    for (const rol of ROLES_ADMIN) {
      const r = await this.pedir(
        {
          method: "GET",
          path: `/api/v1/admin/usuarios?rol=${rol}&pagina=1&tamanoPagina=${TAMANO_PAGINA_ADMINS}`,
        },
        (d) => {
          const items = obj(d) && campo(obj(d)!, "items");
          return Array.isArray(items) ? items : null;
        },
      );
      if (!r.ok) return r;
      for (const u of r.value) {
        const o = obj(u);
        const id = o && texto(o, "id");
        const nombre = o && texto(o, "nombreUsuario");
        if (id && nombre) nombres[id.toLowerCase()] = nombre;
      }
    }
    return ok(nombres);
  }

  private async pedir<T>(
    request: HttpRequest,
    mapear: (data: unknown) => T | null,
  ): Promise<Result<T, PrecioFallo>> {
    try {
      const { status, data } = await this.http.send(request);
      if (status >= 200 && status < 300) {
        const valor = mapear(data);
        return valor === null ? fail({ tipo: "servidor" }) : ok(valor);
      }
      if (status === 401) return fail({ tipo: "sesion" });
      if (status === 403) return fail({ tipo: "sin-permiso" });
      if ([400, 404, 409, 422].includes(status))
        return fail({
          tipo: "rechazado",
          mensaje:
            mensajeDelServidor(data) ??
            (status === 409
              ? "Ya hay un precio programado para esa fecha."
              : "No se pudo guardar el precio."),
        });
      return fail({ tipo: "servidor" });
    } catch (error) {
      return fail(
        error instanceof NetworkError ? { tipo: "red" } : { tipo: "servidor" },
      );
    }
  }
}
