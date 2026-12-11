import {
  crearArchivoFoto,
  crearArchivoFotoDesdeFile,
  inferirMimeType,
} from "./archivoFoto";

describe("inferirMimeType", () => {
  it("deduce el tipo por extensión, sin importar mayúsculas ni query string", () => {
    expect(inferirMimeType("frente.JPG")).toBe("image/jpeg");
    expect(inferirMimeType("file:///a/b/reverso.png?x=1#y")).toBe("image/png");
    expect(inferirMimeType("foto.webp")).toBe("image/webp");
  });

  it("devuelve null si no reconoce la extensión", () => {
    expect(inferirMimeType("archivo.pdf")).toBeNull();
    expect(inferirMimeType("sin-extension")).toBeNull();
  });
});

describe("crearArchivoFoto", () => {
  it("respeta los datos que entrega la plataforma", () => {
    expect(
      crearArchivoFoto({
        uri: "file:///x.png",
        nombre: "carta.png",
        mimeType: "image/png",
        tamanoBytes: 500,
      }),
    ).toEqual({
      uri: "file:///x.png",
      nombre: "carta.png",
      mimeType: "image/png",
      tamanoBytes: 500,
    });
  });

  it("completa nombre y tipo cuando faltan (caso típico de Android)", () => {
    const archivo = crearArchivoFoto({
      uri: "file:///cache/ImagePicker/abc.webp",
      nombre: null,
      mimeType: null,
      tamanoBytes: undefined,
    });
    expect(archivo.mimeType).toBe("image/webp");
    expect(archivo.nombre).toMatch(/^foto-\d+\.webp$/);
    expect(archivo.tamanoBytes).toBeNull();
  });

  it("usa image/jpeg si no puede deducir el tipo", () => {
    const archivo = crearArchivoFoto({ uri: "content://media/42" });
    expect(archivo.mimeType).toBe("image/jpeg");
    expect(archivo.nombre).toMatch(/\.jpg$/);
  });

  it("toma el tamaño del Blob web si la plataforma no lo informa", () => {
    const blob = { size: 1234 } as Blob;
    const archivo = crearArchivoFoto({ uri: "blob:x", archivoWeb: blob });
    expect(archivo.tamanoBytes).toBe(1234);
    expect(archivo.archivoWeb).toBe(blob);
  });
});

describe("crearArchivoFotoDesdeFile", () => {
  const original = URL.createObjectURL;
  afterEach(() => {
    URL.createObjectURL = original;
  });

  it("crea la vista previa y conserva el File para el FormData", () => {
    URL.createObjectURL = jest.fn(() => "blob:http://localhost/123");
    const file = { name: "frente.jpg", type: "image/jpeg", size: 999 } as File;

    expect(crearArchivoFotoDesdeFile(file)).toEqual({
      uri: "blob:http://localhost/123",
      nombre: "frente.jpg",
      mimeType: "image/jpeg",
      tamanoBytes: 999,
      archivoWeb: file,
    });
  });
});
