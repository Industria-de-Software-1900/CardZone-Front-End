import {
  crearFotosIniciales,
  type ArchivoFoto,
  type FotosPublicacion,
} from "../entities/FotoPublicacion";
import {
  esPaso2Completo,
  TAMANO_MAXIMO_FOTO_BYTES,
  validarArchivoFoto,
} from "./reglasPaso2";

const archivo = (cambios: Partial<ArchivoFoto> = {}): ArchivoFoto => ({
  uri: "file:///foto.jpg",
  nombre: "foto.jpg",
  mimeType: "image/jpeg",
  tamanoBytes: 1024,
  ...cambios,
});

const subida = (url = "https://cdn.test/f.jpg") =>
  ({ estado: "subida", archivo: archivo(), url }) as const;

describe("validarArchivoFoto", () => {
  it("acepta JPG, PNG y WebP", () => {
    expect(validarArchivoFoto(archivo())).toBeUndefined();
    expect(
      validarArchivoFoto(archivo({ mimeType: "image/png" })),
    ).toBeUndefined();
    expect(
      validarArchivoFoto(archivo({ mimeType: "IMAGE/WEBP" })),
    ).toBeUndefined();
  });

  it("rechaza otros formatos", () => {
    expect(validarArchivoFoto(archivo({ mimeType: "image/heic" }))).toMatch(
      /Formato no permitido/,
    );
  });

  it("rechaza imágenes de más de 5 MB y acepta tamaño desconocido", () => {
    expect(
      validarArchivoFoto(
        archivo({ tamanoBytes: TAMANO_MAXIMO_FOTO_BYTES + 1 }),
      ),
    ).toMatch(/5 MB/);
    expect(validarArchivoFoto(archivo({ tamanoBytes: null }))).toBeUndefined();
  });
});

describe("esPaso2Completo", () => {
  it("es falso sin fotos", () => {
    expect(esPaso2Completo(crearFotosIniciales())).toBe(false);
  });

  it("es falso si solo está el frente", () => {
    const fotos: FotosPublicacion = { ...crearFotosIniciales(), 1: subida() };
    expect(esPaso2Completo(fotos)).toBe(false);
  });

  it("es falso si el reverso sigue subiendo o falló", () => {
    const base: FotosPublicacion = { ...crearFotosIniciales(), 1: subida() };
    expect(
      esPaso2Completo({
        ...base,
        2: { estado: "subiendo", archivo: archivo() },
      }),
    ).toBe(false);
    expect(
      esPaso2Completo({
        ...base,
        2: { estado: "error", archivo: archivo(), mensaje: "x" },
      }),
    ).toBe(false);
  });

  it("es verdadero con frente y reverso subidos", () => {
    expect(
      esPaso2Completo({ ...crearFotosIniciales(), 1: subida(), 2: subida() }),
    ).toBe(true);
  });

  it("espera a que termine de subir una foto opcional", () => {
    const fotos: FotosPublicacion = {
      ...crearFotosIniciales(),
      1: subida(),
      2: subida(),
      3: { estado: "subiendo", archivo: archivo() },
    };
    expect(esPaso2Completo(fotos)).toBe(false);
  });

  it("una foto opcional con error no bloquea", () => {
    const fotos: FotosPublicacion = {
      ...crearFotosIniciales(),
      1: subida(),
      2: subida(),
      4: { estado: "error", archivo: archivo(), mensaje: "x" },
    };
    expect(esPaso2Completo(fotos)).toBe(true);
  });
});
