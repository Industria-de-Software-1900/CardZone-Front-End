import { fail, ok } from "../../../core/result/Result";
import type { ResumenVendedor } from "../domain/entities/ResumenVendedor";
import type { ResumenVendedorRepository } from "../domain/repositories/ResumenVendedorRepository";
import { ObtenerResumenVendedor } from "./ObtenerResumenVendedor";

const RESUMEN: ResumenVendedor = {
  ventasMes: { mes: "2026-12", cantidad: 0, monto: 0 },
  porCobrar: { cantidad: 0, monto: 0 },
  acciones: [],
};

describe("ObtenerResumenVendedor", () => {
  it("devuelve el resumen del repositorio", async () => {
    const repo: ResumenVendedorRepository = {
      obtener: async () => ok(RESUMEN),
    };
    const res = await new ObtenerResumenVendedor(repo).ejecutar();
    expect(res.ok && res.value).toBe(RESUMEN);
  });

  it("propaga el fallo", async () => {
    const repo: ResumenVendedorRepository = {
      obtener: async () => fail({ tipo: "red" }),
    };
    const res = await new ObtenerResumenVendedor(repo).ejecutar();
    expect(!res.ok && res.error.tipo).toBe("red");
  });
});
