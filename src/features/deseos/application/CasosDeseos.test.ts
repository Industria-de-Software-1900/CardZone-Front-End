import { fail, ok, type Result } from "../../../core/result/Result";
import type { DeseosFallo } from "../domain/errors/DeseosFallo";
import type {
  DeseosLocales,
  DeseosRepository,
} from "../domain/repositories/DeseosRepository";
import { MigrarDeseosLocales } from "./CasosDeseos";

class LocalesFalso implements DeseosLocales {
  guardado: string[] | null = null;
  constructor(private ids: string[]) {}
  async leer() {
    return this.ids;
  }
  async guardar(ids: string[]) {
    this.guardado = ids;
  }
}

const repo = (
  respuestas: Record<string, Result<void, DeseosFallo>>,
): DeseosRepository & { llamados: string[] } => {
  const llamados: string[] = [];
  return {
    llamados,
    listar: jest.fn(),
    quitar: jest.fn(),
    async agregar(id) {
      llamados.push(id);
      return respuestas[id] ?? ok(undefined);
    },
  };
};

describe("MigrarDeseosLocales", () => {
  it("no hace nada si no hay deseos locales", async () => {
    const locales = new LocalesFalso([]);
    const r = repo({});
    expect(await new MigrarDeseosLocales(r, locales).ejecutar()).toEqual(ok(0));
    expect(r.llamados).toEqual([]);
    expect(locales.guardado).toBeNull();
  });

  it("sube todos y vacía la lista local", async () => {
    const locales = new LocalesFalso(["a", "b"]);
    const res = await new MigrarDeseosLocales(repo({}), locales).ejecutar();
    expect(res).toEqual(ok(2));
    expect(locales.guardado).toEqual([]);
  });

  it("descarta los anuncios que ya no existen", async () => {
    const locales = new LocalesFalso(["a", "b"]);
    const r = repo({ a: fail({ tipo: "noEncontrada" }) });
    expect(await new MigrarDeseosLocales(r, locales).ejecutar()).toEqual(ok(1));
    expect(locales.guardado).toEqual([]);
  });

  it("conserva los que fallan por red para reintentar", async () => {
    const locales = new LocalesFalso(["a", "b"]);
    const r = repo({ a: fail({ tipo: "red" }) });
    const res = await new MigrarDeseosLocales(r, locales).ejecutar();
    expect(res).toEqual(fail({ tipo: "red" }));
    expect(locales.guardado).toEqual(["a"]);
  });

  it("si la sesión venció, corta y conserva el resto", async () => {
    const locales = new LocalesFalso(["a", "b", "c"]);
    const r = repo({ a: fail({ tipo: "sesion" }) });
    const res = await new MigrarDeseosLocales(r, locales).ejecutar();
    expect(res).toEqual(fail({ tipo: "sesion" }));
    expect(r.llamados).toEqual(["a"]);
    expect(locales.guardado).toEqual(["a", "b", "c"]);
  });
});
