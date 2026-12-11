import { ok } from "../../../core/result/Result";
import type { ArchivoFoto } from "../domain/entities/FotoPublicacion";
import type { FotoPublicacionRepository } from "../domain/repositories/FotoPublicacionRepository";
import { SubirFotoPublicacion } from "./SubirFotoPublicacion";

const archivo = (cambios: Partial<ArchivoFoto> = {}): ArchivoFoto => ({
  uri: "file:///f.jpg",
  nombre: "f.jpg",
  mimeType: "image/jpeg",
  tamanoBytes: 100,
  ...cambios,
});

function repositorio(): jest.Mocked<FotoPublicacionRepository> {
  return { subir: jest.fn().mockResolvedValue(ok("https://cdn.test/f.jpg")) };
}

describe("SubirFotoPublicacion", () => {
  it("sube una imagen válida y devuelve su URL", async () => {
    const repo = repositorio();
    const resultado = await new SubirFotoPublicacion(repo).ejecutar(archivo());
    expect(resultado).toEqual({ ok: true, value: "https://cdn.test/f.jpg" });
    expect(repo.subir).toHaveBeenCalledTimes(1);
  });

  it("no llama al servidor si la imagen supera 5 MB", async () => {
    const repo = repositorio();
    const resultado = await new SubirFotoPublicacion(repo).ejecutar(
      archivo({ tamanoBytes: 6 * 1024 * 1024 }),
    );
    expect(resultado).toEqual({
      ok: false,
      error: {
        tipo: "rechazada",
        mensaje: "La imagen no puede superar los 5 MB.",
      },
    });
    expect(repo.subir).not.toHaveBeenCalled();
  });
});
