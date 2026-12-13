import type { UsuarioBloqueado } from "../../domain/entities/Bloqueo";
import { comoObjeto } from "./mensajesMapper";

const texto = (v: unknown): string | null =>
  typeof v === "string" && v !== "" ? v : null;

/** `UsuarioBloqueadoDto`: `[{ usuarioId, nombreUsuario, bloqueadoEn }]`. */
export function aListaBloqueados(data: unknown): UsuarioBloqueado[] | null {
  if (!Array.isArray(data)) return null;
  const lista: UsuarioBloqueado[] = [];
  for (const item of data) {
    const dto = comoObjeto<Record<string, unknown>>(item);
    const id = texto(dto?.usuarioId ?? dto?.id);
    if (!dto || !id) continue;
    lista.push({
      id,
      nombre: texto(dto.nombreUsuario) ?? "Usuario",
      bloqueadoEn: texto(dto.bloqueadoEn ?? dto.creadoEn),
    });
  }
  return lista;
}
