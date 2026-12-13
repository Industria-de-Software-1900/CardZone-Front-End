import {
  CLAVE_DESEOS_LOCALES,
  DeseosLocalesAsyncStorage,
} from "./DeseosLocalesAsyncStorage";

const almacen = (inicial: string | null) => {
  const datos: Record<string, string> = {};
  if (inicial !== null) datos[CLAVE_DESEOS_LOCALES] = inicial;
  return {
    datos,
    getItem: async (k: string) => datos[k] ?? null,
    setItem: async (k: string, v: string) => {
      datos[k] = v;
    },
  };
};

describe("DeseosLocalesAsyncStorage", () => {
  it("lee la lista guardada", async () => {
    const l = new DeseosLocalesAsyncStorage(almacen('["a","b"]'));
    expect(await l.leer()).toEqual(["a", "b"]);
  });

  it("devuelve vacío si no hay nada o los datos están corruptos", async () => {
    expect(await new DeseosLocalesAsyncStorage(almacen(null)).leer()).toEqual(
      [],
    );
    expect(
      await new DeseosLocalesAsyncStorage(almacen("{roto")).leer(),
    ).toEqual([]);
    expect(
      await new DeseosLocalesAsyncStorage(almacen('{"a":1}')).leer(),
    ).toEqual([]);
  });

  it("ignora elementos que no son texto", async () => {
    const l = new DeseosLocalesAsyncStorage(almacen('["a",1,null]'));
    expect(await l.leer()).toEqual(["a"]);
  });

  it("guarda la lista", async () => {
    const a = almacen(null);
    await new DeseosLocalesAsyncStorage(a).guardar(["x"]);
    expect(a.datos[CLAVE_DESEOS_LOCALES]).toBe('["x"]');
  });
});
