import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import { fail, ok, type Result } from "../../../../core/result/Result";
import type { Camara, CamaraFallo } from "../../application/Camara";
import { SubirFotoPublicacion } from "../../application/SubirFotoPublicacion";
import type { ArchivoFoto } from "../../domain/entities/FotoPublicacion";
import type {
  FotoPublicacionRepository,
  SubidaFotoFallo,
} from "../../domain/repositories/FotoPublicacionRepository";
import { crearBorradorPublicacionStore } from "../../infrastructure/store/useBorradorPublicacionStore";
import { usePublicarPaso2 } from "./usePublicarPaso2";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

type ResultadoSubida = Result<string, SubidaFotoFallo>;

/** Repositorio cuyas subidas quedan pendientes hasta que la prueba las resuelve. */
class RepositorioControlado implements FotoPublicacionRepository {
  pendientes: ((r: ResultadoSubida) => void)[] = [];
  subir(): Promise<ResultadoSubida> {
    return new Promise((resolver) => this.pendientes.push(resolver));
  }
  async resolver(indice: number, resultado: ResultadoSubida) {
    await act(async () => {
      this.pendientes[indice]?.(resultado);
    });
  }
}

class CamaraFalsa implements Camara {
  puedeTomarFoto = true;
  siguiente: Result<ArchivoFoto | null, CamaraFallo> = ok(null);
  async tomarFoto() {
    return this.siguiente;
  }
  async elegirImagen() {
    return this.siguiente;
  }
}

const archivo = (nombre: string): ArchivoFoto => ({
  uri: `file:///${nombre}`,
  nombre,
  mimeType: "image/jpeg",
  tamanoBytes: 1000,
});

function montar() {
  const store = crearBorradorPublicacionStore();
  const repo = new RepositorioControlado();
  const camara = new CamaraFalsa();
  let actual!: ReturnType<typeof usePublicarPaso2>;
  let renderer!: ReactTestRenderer;

  const Prueba = () => {
    actual = usePublicarPaso2(new SubirFotoPublicacion(repo), camara, store);
    return null;
  };
  act(() => {
    renderer = create(React.createElement(Prueba));
  });

  return {
    hook: () => actual,
    repo,
    camara,
    store,
    desmontar: () => act(() => renderer.unmount()),
  };
}

describe("usePublicarPaso2", () => {
  it("Siguiente queda deshabilitado hasta subir frente y reverso", async () => {
    const { hook, repo, desmontar } = montar();
    expect(hook().esValido).toBe(false);

    await act(async () => {
      void hook().subir(1, archivo("frente.jpg"));
      void hook().subir(2, archivo("reverso.jpg"));
    });
    expect(hook().fotos[1].estado).toBe("subiendo");
    expect(hook().fotos[2].estado).toBe("subiendo");
    expect(hook().esValido).toBe(false);

    await repo.resolver(0, ok("https://cdn.test/frente.jpg"));
    expect(hook().fotos[1]).toMatchObject({
      estado: "subida",
      url: "https://cdn.test/frente.jpg",
    });
    expect(hook().esValido).toBe(false);

    await repo.resolver(1, ok("https://cdn.test/reverso.jpg"));
    expect(hook().esValido).toBe(true);
    desmontar();
  });

  it("muestra el error por foto y permite reintentar", async () => {
    const { hook, repo, desmontar } = montar();

    await act(async () => {
      void hook().subir(1, archivo("frente.jpg"));
    });
    await repo.resolver(0, fail({ tipo: "red" }));
    expect(hook().fotos[1]).toMatchObject({
      estado: "error",
      mensaje: "Sin conexión. Revisa tu red y reintenta.",
    });

    await act(async () => {
      void hook().reintentar(1);
    });
    expect(hook().fotos[1].estado).toBe("subiendo");
    await repo.resolver(1, ok("https://cdn.test/frente.jpg"));
    expect(hook().fotos[1].estado).toBe("subida");
    desmontar();
  });

  it("rechaza en el cliente formatos no permitidos sin llamar al servidor", async () => {
    const { hook, repo, desmontar } = montar();
    await act(async () => {
      await hook().subir(3, { ...archivo("a.gif"), mimeType: "image/gif" });
    });
    expect(repo.pendientes).toHaveLength(0);
    expect(hook().fotos[3]).toMatchObject({ estado: "error" });
    desmontar();
  });

  it("quitar vacía el slot e ignora la subida en curso", async () => {
    const { hook, repo, desmontar } = montar();
    await act(async () => {
      void hook().subir(1, archivo("frente.jpg"));
    });
    act(() => hook().quitar(1));
    expect(hook().fotos[1].estado).toBe("vacia");

    await repo.resolver(0, ok("https://cdn.test/frente.jpg"));
    expect(hook().fotos[1].estado).toBe("vacia");
    desmontar();
  });

  it("reemplazar descarta el resultado de la foto anterior", async () => {
    const { hook, repo, desmontar } = montar();
    await act(async () => {
      void hook().subir(2, archivo("vieja.jpg"));
    });
    await act(async () => {
      void hook().subir(2, archivo("nueva.jpg"));
    });

    await repo.resolver(1, ok("https://cdn.test/nueva.jpg"));
    await repo.resolver(0, ok("https://cdn.test/vieja.jpg"));
    expect(hook().fotos[2]).toMatchObject({
      estado: "subida",
      url: "https://cdn.test/nueva.jpg",
    });
    desmontar();
  });

  it("si el usuario cancela la cámara se conserva la foto actual", async () => {
    const { hook, repo, camara, desmontar } = montar();
    await act(async () => {
      void hook().subir(1, archivo("frente.jpg"));
    });
    await repo.resolver(0, ok("https://cdn.test/frente.jpg"));

    camara.siguiente = ok(null);
    await act(async () => {
      await hook().capturar(1, "camara");
    });
    expect(hook().fotos[1].estado).toBe("subida");
    desmontar();
  });

  it("sin permiso de cámara muestra un aviso y no toca la foto", async () => {
    const { hook, camara, desmontar } = montar();
    camara.siguiente = fail("sin-permiso");
    await act(async () => {
      await hook().capturar(1, "camara");
    });
    expect(hook().avisoCamara).toMatch(/Permite el acceso a la cámara/);
    expect(hook().fotos[1].estado).toBe("vacia");
    desmontar();
  });

  it("la foto elegida en galería se sube y se conserva en el borrador", async () => {
    const { hook, repo, camara, store, desmontar } = montar();
    camara.siguiente = ok(archivo("galeria.jpg"));
    await act(async () => {
      void hook().capturar(4, "galeria");
    });
    await repo.resolver(0, ok("https://cdn.test/galeria.jpg"));
    expect(store.getState().borrador.fotos[4]).toMatchObject({
      estado: "subida",
      url: "https://cdn.test/galeria.jpg",
    });
    desmontar();
  });
});
