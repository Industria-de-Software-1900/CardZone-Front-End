import type { DeseosLocales } from "../domain/repositories/DeseosRepository";

/** Lo mínimo que se necesita de AsyncStorage (facilita las pruebas). */
export interface AlmacenClaveValor {
  getItem(clave: string): Promise<string | null>;
  setItem(clave: string, valor: string): Promise<void>;
}

/** Misma clave con la que la app guardaba la lista antes de tenerla en la cuenta. */
export const CLAVE_DESEOS_LOCALES = "cardzone.listaDeseos";

export class DeseosLocalesAsyncStorage implements DeseosLocales {
  constructor(private readonly almacen: AlmacenClaveValor) {}

  async leer(): Promise<string[]> {
    try {
      const crudo = await this.almacen.getItem(CLAVE_DESEOS_LOCALES);
      const lista: unknown = crudo ? JSON.parse(crudo) : [];
      return Array.isArray(lista)
        ? lista.filter((i): i is string => typeof i === "string")
        : [];
    } catch {
      return [];
    }
  }

  async guardar(ids: string[]): Promise<void> {
    await this.almacen.setItem(CLAVE_DESEOS_LOCALES, JSON.stringify(ids));
  }
}
