import type { ListaDeseosRepository } from "../domain/repositories/PublicacionesRepository";

/** Lo mínimo que se necesita de AsyncStorage (facilita las pruebas). */
export interface AlmacenClaveValor {
  getItem(clave: string): Promise<string | null>;
  setItem(clave: string, valor: string): Promise<void>;
}

const CLAVE = "cardzone.listaDeseos";

/**
 * Lista de deseos guardada en el dispositivo.
 * El backend aún no expone endpoints de lista de deseos (solo la entidad);
 * cuando existan, basta con otro adaptador de ListaDeseosRepository.
 */
export class ListaDeseosLocal implements ListaDeseosRepository {
  constructor(private readonly almacen: AlmacenClaveValor) {}

  async contiene(publicacionId: string): Promise<boolean> {
    return (await this.leer()).includes(publicacionId);
  }

  async alternar(publicacionId: string): Promise<boolean> {
    const ids = await this.leer();
    const estaba = ids.includes(publicacionId);
    const nuevos = estaba
      ? ids.filter((i) => i !== publicacionId)
      : [...ids, publicacionId];
    await this.almacen.setItem(CLAVE, JSON.stringify(nuevos));
    return !estaba;
  }

  private async leer(): Promise<string[]> {
    try {
      const crudo = await this.almacen.getItem(CLAVE);
      const lista: unknown = crudo ? JSON.parse(crudo) : [];
      return Array.isArray(lista)
        ? lista.filter((i): i is string => typeof i === "string")
        : [];
    } catch {
      return [];
    }
  }
}
