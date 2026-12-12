import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import { fail, ok, type Result } from "../../../../core/result/Result";
import { EditarPublicacion } from "../../application/EditarPublicacion";
import { ObtenerCatalogosPublicacion } from "../../application/ObtenerCatalogosPublicacion";
import { PublicarArticulo } from "../../application/PublicarArticulo";
import { crearDatosPaso3Inicial } from "../../domain/entities/DatosPaso3";
import type { NuevaPublicacion } from "../../domain/entities/NuevaPublicacion";
import type { PublicarFallo } from "../../domain/errors/PublicarFallo";
import type { PublicacionRepository } from "../../domain/repositories/PublicacionRepository";
import { crearBorradorPublicacionStore } from "../../infrastructure/store/useBorradorPublicacionStore";
import {
  borradorCompleto,
  catalogosReales,
} from "../../testing/borradorCompleto";
import { usePublicarPaso3 } from "./usePublicarPaso3";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

class RepositorioFalso implements PublicacionRepository {
  recibidas: NuevaPublicacion[] = [];
  editadas: { id: string; publicacion: NuevaPublicacion }[] = [];
  respuestaEdicion: Result<void, PublicarFallo> = ok(undefined);
  respuesta: Result<{ id: string }, PublicarFallo> = ok({ id: "nuevo-1" });
  async crear(p: NuevaPublicacion) {
    this.recibidas.push(p);
    return this.respuesta;
  }
  async obtenerParaEditar() {
    return fail<PublicarFallo>({ tipo: "noEncontrada" });
  }
  async editar(id: string, p: NuevaPublicacion) {
    this.editadas.push({ id, publicacion: p });
    return this.respuestaEdicion;
  }
}

/** Monta el hook con un borrador de Paso 1 y 2 completos y el Paso 3 vacío (o el indicado). */
function montar(
  paso3 = crearDatosPaso3Inicial(),
  edicion: { id: string; categoriaId: number } | null = null,
) {
  const store = crearBorradorPublicacionStore();
  store.setState({ borrador: { ...borradorCompleto(), paso3 }, edicion });
  const repo = new RepositorioFalso();
  const caso = new PublicarArticulo(
    repo,
    new ObtenerCatalogosPublicacion({
      obtenerCatalogos: async () => ok(catalogosReales()),
    }),
    catalogosReales(),
  );

  const obtenerCatalogos = new ObtenerCatalogosPublicacion({
    obtenerCatalogos: async () => ok(catalogosReales()),
  });
  const editar = new EditarPublicacion(
    repo,
    obtenerCatalogos,
    catalogosReales(),
  );

  let actual!: ReturnType<typeof usePublicarPaso3>;
  let renderer!: ReactTestRenderer;
  const Prueba = () => {
    actual = usePublicarPaso3(caso, store, editar);
    return null;
  };
  act(() => {
    renderer = create(React.createElement(Prueba));
  });
  return {
    hook: () => actual,
    store,
    repo,
    desmontar: () =>
      act(() => {
        renderer.unmount();
      }),
  };
}

describe("usePublicarPaso3", () => {
  it("inicia inválido: Publicar deshabilitado y sin errores visibles", () => {
    const { hook, desmontar } = montar();

    expect(hook().esValido).toBe(false);
    expect(hook().errores).toEqual({});
    desmontar();
  });

  it("muestra precio y pagos en Venta y Trade/Venta, y los oculta en Trade (CA1)", () => {
    const { hook, desmontar } = montar();

    act(() => hook().cambiar("modalidad", "Venta"));
    expect(hook().mostrarPrecio).toBe(true);
    expect(hook().mostrarPagos).toBe(true);

    act(() => hook().cambiar("modalidad", "VentaTrade"));
    expect(hook().mostrarPrecio).toBe(true);

    act(() => hook().cambiar("modalidad", "Trade"));
    expect(hook().mostrarPrecio).toBe(false);
    expect(hook().mostrarPagos).toBe(false);
    desmontar();
  });

  it("alterna métodos de pago y tipos de entrega; el costo de envío aparece con encomienda (CA3)", () => {
    const { hook, desmontar } = montar();

    act(() => hook().alternarMetodoPago("Efectivo"));
    act(() => hook().alternarMetodoPago("Transferencia"));
    act(() => hook().alternarMetodoPago("Efectivo"));
    expect(hook().datos.metodosPago).toEqual(["Transferencia"]);

    expect(hook().mostrarCostoEnvio).toBe(false);
    act(() => hook().alternarTipoEntrega("Encomienda"));
    expect(hook().mostrarCostoEnvio).toBe(true);
    act(() => hook().alternarTipoEntrega("Encomienda"));
    expect(hook().mostrarCostoEnvio).toBe(false);
    desmontar();
  });

  it("cuenta los caracteres de la descripción (CA4)", () => {
    const { hook, desmontar } = montar();

    act(() => hook().cambiar("descripcion", "Casi nueva"));

    expect(hook().caracteresDescripcion).toBe(10);
    expect(hook().maxDescripcion).toBe(1000);
    desmontar();
  });

  it("muestra el error de un campo solo después de tocarlo", () => {
    const { hook, desmontar } = montar();

    expect(hook().errores.ciudad).toBeUndefined();
    act(() => hook().marcarTocado("ciudad"));

    expect(hook().errores.ciudad).toBe("Ingrese la ciudad");
    desmontar();
  });

  it("al publicar con el formulario inválido no llama al servidor y muestra todos los errores", async () => {
    const { hook, repo, desmontar } = montar();

    let id: string | null = "x";
    await act(async () => {
      id = await hook().publicar();
    });

    expect(id).toBeNull();
    expect(repo.recibidas).toHaveLength(0);
    expect(hook().errores.modalidad).toBe("Seleccione la modalidad");
    desmontar();
  });

  it("publica, devuelve el id y reinicia el borrador (CA5)", async () => {
    const { hook, repo, store, desmontar } = montar({
      ...crearDatosPaso3Inicial(),
      ...borradorCompleto().paso3,
    });
    expect(hook().esValido).toBe(true);

    let id: string | null = null;
    await act(async () => {
      id = await hook().publicar();
    });

    expect(id).toBe("nuevo-1");
    expect(repo.recibidas).toHaveLength(1);
    expect(store.getState().borrador.paso3).toEqual(crearDatosPaso3Inicial());
    desmontar();
  });

  it("reparte el 400 del servidor: campo del paso 3 en su campo, otros pasos como aviso (CA6)", async () => {
    const { hook, repo, store, desmontar } = montar({
      ...crearDatosPaso3Inicial(),
      ...borradorCompleto().paso3,
    });
    repo.respuesta = fail({
      tipo: "validacion",
      errores: [
        {
          campo: "Precio",
          paso: 3,
          mensaje: "El precio debe ser mayor que 0.",
        },
        {
          campo: "Fotos[0].Url",
          paso: 2,
          mensaje: "La URL de la foto no es válida.",
        },
        { campo: "Titulo", paso: 1, mensaje: "El título es obligatorio." },
      ],
    });

    let id: string | null = "x";
    await act(async () => {
      id = await hook().publicar();
    });

    expect(id).toBeNull();
    expect(hook().errores.precio).toBe("El precio debe ser mayor que 0.");
    expect(hook().avisosOtrosPasos).toEqual([
      { paso: 2, mensajes: ["La URL de la foto no es válida."] },
      { paso: 1, mensajes: ["El título es obligatorio."] },
    ]);
    expect(store.getState().borrador.paso3.ciudad).not.toBe("");

    act(() => hook().cambiar("precio", "4000"));
    expect(hook().errores.precio).toBeUndefined();
    desmontar();
  });

  it("marca limitePlan cuando el servidor rechaza por el límite del plan (422)", async () => {
    const { hook, repo, desmontar } = montar({
      ...crearDatosPaso3Inicial(),
      ...borradorCompleto().paso3,
    });
    repo.respuesta = fail({
      tipo: "limite",
      mensaje: "Límite del plan Gratis.",
    });

    await act(async () => {
      await hook().publicar();
    });

    expect(hook().limitePlan).toBe(true);
    expect(hook().errorGeneral).toBeUndefined();
    expect(hook().enviando).toBe(false);
    desmontar();
  });

  describe("modo edición", () => {
    const PASO3_VALIDO = borradorCompleto().paso3;

    it("guarda los cambios con PUT y devuelve el id del anuncio", async () => {
      const { hook, repo, store, desmontar } = montar(PASO3_VALIDO, {
        id: "p-7",
        categoriaId: 5,
      });
      expect(hook().editando).toBe(true);

      let id: string | null = null;
      await act(async () => {
        id = await hook().publicar();
      });

      expect(id).toBe("p-7");
      expect(repo.recibidas).toHaveLength(0);
      expect(repo.editadas[0]?.id).toBe("p-7");
      expect(repo.editadas[0]?.publicacion.categoriaId).toBe(5);
      expect(store.getState().edicion).toBeNull();
      desmontar();
    });

    it("un 409 del servidor se muestra y no sale de la edición", async () => {
      const { hook, repo, store, desmontar } = montar(PASO3_VALIDO, {
        id: "p-7",
        categoriaId: 5,
      });
      repo.respuestaEdicion = fail({
        tipo: "conflicto",
        mensaje: "El anuncio está en negociación.",
      });

      let id: string | null = "x";
      await act(async () => {
        id = await hook().publicar();
      });

      expect(id).toBeNull();
      expect(hook().errorGeneral).toBe("El anuncio está en negociación.");
      expect(store.getState().edicion).not.toBeNull();
      desmontar();
    });
  });
});
