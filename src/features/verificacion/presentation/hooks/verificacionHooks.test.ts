import React from "react";
import { act, create } from "react-test-renderer";
import { fail, ok } from "../../../../core/result/Result";
import type { ObtenerCatalogosPublicacion } from "../../../publicar/application/ObtenerCatalogosPublicacion";
import {
  EnviarReporteVerificacion,
  ListarVerificacionesPendientes,
  ObtenerSolicitudVerificacion,
  SolicitarVerificacion,
} from "../../application/CasosVerificacion";
import type { ReporteVerificacion } from "../../domain/entities/SolicitudVerificacion";
import type { VerificacionRepository } from "../../domain/repositories/VerificacionRepository";
import type { DependenciasVerificacion } from "../DependenciasVerificacion";
import { useReporteVerificacion } from "./useReporteVerificacion";
import { useSolicitarVerificacion } from "./useSolicitarVerificacion";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

function repoFalso(cambios: Partial<VerificacionRepository> = {}) {
  const reportes: ReporteVerificacion[] = [];
  const repo: VerificacionRepository = {
    solicitar: async () => ok({ estado: "Pendiente", motivo: null }),
    listarPendientes: async () =>
      ok({ items: [], pagina: 1, tamanoPagina: 20, total: 0 }),
    obtener: async (id) =>
      ok({
        id,
        publicacionId: "p1",
        titulo: "Charizard",
        descripcion: null,
        tipo: "carta",
        condicionDeclarada: "LP",
        fotos: [],
        solicitadaEn: "",
      }),
    enviarReporte: async (_id, reporte) => {
      reportes.push(reporte);
      return ok(undefined);
    },
    ...cambios,
  };
  return { repo, reportes };
}

function deps(repo: VerificacionRepository): DependenciasVerificacion {
  return {
    solicitar: new SolicitarVerificacion(repo),
    listarPendientes: new ListarVerificacionesPendientes(repo),
    obtenerSolicitud: new ObtenerSolicitudVerificacion(repo),
    enviarReporte: new EnviarReporteVerificacion(repo),
    obtenerCatalogos: {
      ejecutar: async () =>
        ok({
          condicionesCarta: [
            { id: "NM", etiqueta: "Near Mint", descripcion: "Como nueva." },
            { id: "LP", etiqueta: "Lightly Played" },
          ],
          condicionesVideojuego: [],
        }),
    } as unknown as ObtenerCatalogosPublicacion,
  };
}

async function montar<T>(usar: () => T) {
  let actual!: T;
  function Sonda() {
    actual = usar();
    return null;
  }
  await act(async () => {
    create(React.createElement(Sonda));
  });
  return () => actual;
}

describe("useSolicitarVerificacion", () => {
  it("pasa a pendiente sin recargar la lista", async () => {
    const { repo } = repoFalso();
    const caso = new SolicitarVerificacion(repo);
    const vm = await montar(() => useSolicitarVerificacion(caso));
    expect(vm().estadoDe("p1", null).verificacion).toBeNull();
    await act(async () => vm().solicitar("p1"));
    expect(vm().estadoDe("p1", null)).toEqual({
      verificacion: { estado: "Pendiente", motivo: null },
      enCurso: false,
      error: undefined,
    });
  });

  it("muestra el error y marca la sesión expirada", async () => {
    const { repo } = repoFalso({
      solicitar: async () => fail({ tipo: "sesion" }),
    });
    const caso = new SolicitarVerificacion(repo);
    const vm = await montar(() => useSolicitarVerificacion(caso));
    await act(async () => vm().solicitar("p1"));
    expect(vm().sesionExpirada).toBe(true);
    expect(vm().estadoDe("p1", null).error).toBe("Su sesión expiró.");
  });
});

describe("useReporteVerificacion", () => {
  it("usa la guía del backend y envía un reporte auténtico", async () => {
    const { repo, reportes } = repoFalso();
    const d = deps(repo);
    const vm = await montar(() => useReporteVerificacion(d, "s1"));
    expect(vm().solicitud?.titulo).toBe("Charizard");
    expect(vm().opcionesCondicion.map((o) => o.id)).toEqual(["NM", "LP"]);

    await act(async () => vm().enviar());
    expect(vm().errores.autentico).toBeDefined();
    expect(reportes).toHaveLength(0);

    act(() => vm().setAutentico(true));
    await act(async () => vm().enviar());
    expect(vm().errores.condicionVerificada).toBeDefined();

    act(() => vm().setCondicion("NM"));
    await act(async () => vm().enviar());
    expect(reportes).toEqual([
      { autentico: true, condicionVerificada: "NM", observaciones: "" },
    ]);
    expect(vm().enviado).toBe(true);
  });

  it("un rechazo no envía condición y muestra errores del backend", async () => {
    const { repo, reportes } = repoFalso();
    repo.enviarReporte = async (_id, r) => {
      reportes.push(r);
      return fail({ tipo: "sin-permiso" });
    };
    const d = deps(repo);
    const vm = await montar(() => useReporteVerificacion(d, "s1"));
    act(() => {
      vm().setAutentico(false);
      vm().setCondicion("NM");
      vm().setObservaciones("  El holograma es una calcomanía.  ");
    });
    await act(async () => vm().enviar());
    expect(reportes).toEqual([
      {
        autentico: false,
        condicionVerificada: null,
        observaciones: "El holograma es una calcomanía.",
      },
    ]);
    expect(vm().errorEnvio).toMatch(/No tiene permiso/);
    expect(vm().enviado).toBe(false);
  });
});
