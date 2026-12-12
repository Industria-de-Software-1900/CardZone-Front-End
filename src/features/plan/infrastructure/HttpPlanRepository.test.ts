import {
  NetworkError,
  type HttpClient,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import { HttpPlanRepository } from "./HttpPlanRepository";

const conRespuesta = (r: HttpResponse | Error): HttpClient => ({
  send: <T>() =>
    r instanceof Error
      ? Promise.reject(r)
      : Promise.resolve({ status: r.status, data: r.data as T | undefined }),
});

describe("HttpPlanRepository", () => {
  it("lee activas y restantes de /usuarios/me", async () => {
    const repo = new HttpPlanRepository(
      conRespuesta({
        status: 200,
        data: {
          plan: "Gratis",
          publicacionesActivas: 1,
          publicacionesActivasRestantes: 1,
        },
      }),
    );
    expect(await repo.obtenerEstado()).toEqual({
      ok: true,
      value: { activas: 1, restantes: 1 },
    });
  });

  it("restantes null significa sin límite", async () => {
    const repo = new HttpPlanRepository(
      conRespuesta({
        status: 200,
        data: { publicacionesActivas: 7, publicacionesActivasRestantes: null },
      }),
    );
    expect(await repo.obtenerEstado()).toEqual({
      ok: true,
      value: { activas: 7, restantes: null },
    });
  });

  it("mapea 401, respuesta inválida y red", async () => {
    expect(
      await new HttpPlanRepository(
        conRespuesta({ status: 401, data: undefined }),
      ).obtenerEstado(),
    ).toEqual({ ok: false, error: { tipo: "noAutorizado" } });
    expect(
      await new HttpPlanRepository(
        conRespuesta({ status: 200, data: {} }),
      ).obtenerEstado(),
    ).toEqual({ ok: false, error: { tipo: "servidor" } });
    expect(
      await new HttpPlanRepository(
        conRespuesta(new NetworkError()),
      ).obtenerEstado(),
    ).toEqual({ ok: false, error: { tipo: "red" } });
  });
});
