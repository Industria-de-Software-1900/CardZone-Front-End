import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import { fail, ok, type Result } from "../../../../core/result/Result";
import { EliminarPublicacion } from "../../application/EliminarPublicacion";
import { ListarMisPublicaciones } from "../../application/ListarMisPublicaciones";
import { PausarPublicacion } from "../../application/PausarPublicacion";
import { ReactivarPublicacion } from "../../application/ReactivarPublicacion";
import type {
  EstadoPublicacion,
  MiPublicacion,
  PaginaMisPublicaciones,
} from "../../domain/entities/MiPublicacion";
import type { MisPublicacionesFallo } from "../../domain/errors/MisPublicacionesFallo";
import type {
  ConsultaMisPublicaciones,
  MisPublicacionesRepository,
} from "../../domain/repositories/MisPublicacionesRepository";
import { useMisPublicaciones } from "./useMisPublicaciones";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const crear = (id: string, estado: EstadoPublicacion): MiPublicacion => ({
  id,
  titulo: `Anuncio ${id}`,
  precio: 100,
  modalidad: "Venta",
  estado,
  condicionDeclarada: "NM",
  fotoPrincipal: null,
  vistas: 0,
  creadoEn: "",
  actualizadoEn: "",
  verificacion: null,
});

class RepoFalso implements MisPublicacionesRepository {
  consultas: ConsultaMisPublicaciones[] = [];
  llamadas: string[] = [];
  datos: MiPublicacion[] = [crear("a", "Activa"), crear("b", "Pausada")];
  resultadoAccion: Result<void, MisPublicacionesFallo> = ok(undefined);
  falloListar: MisPublicacionesFallo | null = null;
  total: number | null = null;

  async listar(c: ConsultaMisPublicaciones) {
    this.consultas.push(c);
    if (this.falloListar) return fail(this.falloListar);
    const filtrados = this.datos.filter(
      (p) => !c.estado || p.estado === c.estado,
    );
    const pagina: PaginaMisPublicaciones = {
      items: filtrados,
      pagina: c.pagina,
      tamanoPagina: c.tamanoPagina,
      total: this.total ?? filtrados.length,
    };
    return ok(pagina);
  }
  async pausar(id: string) {
    this.llamadas.push(`pausar:${id}`);
    return this.resultadoAccion;
  }
  async reactivar(id: string) {
    this.llamadas.push(`reactivar:${id}`);
    return this.resultadoAccion;
  }
  async eliminar(id: string) {
    this.llamadas.push(`eliminar:${id}`);
    return this.resultadoAccion;
  }
}

async function montar(repo = new RepoFalso()) {
  let actual!: ReturnType<typeof useMisPublicaciones>;
  let renderer!: ReactTestRenderer;
  const casos = {
    listar: new ListarMisPublicaciones(repo),
    pausar: new PausarPublicacion(repo),
    reactivar: new ReactivarPublicacion(repo),
    eliminar: new EliminarPublicacion(repo),
  };
  const Prueba = () => {
    actual = useMisPublicaciones(casos);
    return null;
  };
  await act(async () => {
    renderer = create(React.createElement(Prueba));
  });
  return { hook: () => actual, repo, renderer };
}

describe("useMisPublicaciones", () => {
  it("carga la primera página sin filtro", async () => {
    const { hook, repo } = await montar();
    expect(hook().cargando).toBe(false);
    expect(hook().items.map((p) => p.id)).toEqual(["a", "b"]);
    expect(repo.consultas[0]).toMatchObject({ estado: undefined, pagina: 1 });
  });

  it("cambiar el filtro vuelve a la página 1 con el estado elegido", async () => {
    const { hook, repo } = await montar();
    await act(async () => hook().cambiarFiltro("Pausada"));
    expect(repo.consultas.at(-1)).toMatchObject({
      estado: "Pausada",
      pagina: 1,
    });
    expect(hook().items.map((p) => p.id)).toEqual(["b"]);
  });

  it("muestra el error de la lista y permite reintentar", async () => {
    const repo = new RepoFalso();
    repo.falloListar = { tipo: "red" };
    const { hook } = await montar(repo);
    expect(hook().error).toEqual({ tipo: "red" });
    repo.falloListar = null;
    await act(async () => hook().recargar());
    expect(hook().error).toBeNull();
    expect(hook().items).toHaveLength(2);
  });

  it("pausar cambia el estado de la tarjeta", async () => {
    const { hook } = await montar();
    await act(async () => hook().pausar(hook().items[0]!));
    expect(hook().items[0]?.estado).toBe("Pausada");
  });

  it("con filtro, reactivar saca la tarjeta de «Pausadas»", async () => {
    const { hook } = await montar();
    await act(async () => hook().cambiarFiltro("Pausada"));
    await act(async () => hook().reactivar(hook().items[0]!));
    expect(hook().items).toHaveLength(0);
  });

  it("eliminar no borra hasta confirmar", async () => {
    const { hook, repo } = await montar();
    act(() => hook().pedirEliminar(hook().items[0]!));
    expect(hook().porEliminar?.id).toBe("a");
    expect(repo.llamadas).toEqual([]);

    act(() => hook().cancelarEliminar());
    expect(hook().porEliminar).toBeNull();
    expect(repo.llamadas).toEqual([]);

    act(() => hook().pedirEliminar(hook().items[0]!));
    await act(async () => hook().confirmarEliminar());
    expect(repo.llamadas).toEqual(["eliminar:a"]);
    expect(hook().items.map((p) => p.id)).toEqual(["b"]);
  });

  it("un 409 deja la tarjeta y muestra el mensaje del servidor", async () => {
    const repo = new RepoFalso();
    repo.resultadoAccion = fail({
      tipo: "conflicto",
      mensaje: "Hay un pedido en curso.",
    });
    const { hook } = await montar(repo);
    act(() => hook().pedirEliminar(hook().items[0]!));
    await act(async () => hook().confirmarEliminar());
    expect(hook().items).toHaveLength(2);
    expect(hook().errores.a).toBe("Hay un pedido en curso.");
  });

  it("un 422 al reactivar muestra el límite del plan", async () => {
    const repo = new RepoFalso();
    repo.resultadoAccion = fail({
      tipo: "limite",
      mensaje: "Límite alcanzado.",
    });
    const { hook } = await montar(repo);
    await act(async () => hook().reactivar(hook().items[1]!));
    expect(hook().items[1]?.estado).toBe("Pausada");
    expect(hook().errores.b).toBe("Límite alcanzado.");
  });

  it("una sesión vencida se marca para volver al inicio de sesión", async () => {
    const repo = new RepoFalso();
    repo.resultadoAccion = fail({ tipo: "sesion" });
    const { hook } = await montar(repo);
    await act(async () => hook().pausar(hook().items[0]!));
    expect(hook().sesionExpirada).toBe(true);
  });

  it("cargarMas pide la página siguiente sin duplicar", async () => {
    const repo = new RepoFalso();
    repo.total = 4;
    const { hook } = await montar(repo);
    expect(hook().hayMas).toBe(true);
    await act(async () => hook().cargarMas());
    expect(repo.consultas.at(-1)).toMatchObject({ pagina: 2 });
    expect(hook().items.map((p) => p.id)).toEqual(["a", "b"]);
  });
});
