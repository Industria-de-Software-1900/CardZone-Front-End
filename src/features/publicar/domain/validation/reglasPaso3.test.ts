import {
  crearDatosPaso3Inicial,
  type DatosPaso3,
} from "../entities/DatosPaso3";
import { esPaso3Completo, validarPaso3 } from "./reglasPaso3";

const valido = (cambios: Partial<DatosPaso3> = {}): DatosPaso3 => ({
  ...crearDatosPaso3Inicial(),
  modalidad: "Venta",
  precio: "3500",
  metodosPago: ["Efectivo"],
  tipoEntrega: ["EnPersona"],
  ciudad: "Tegucigalpa",
  ...cambios,
});

describe("reglasPaso3", () => {
  it("el estado inicial es inválido y pide modalidad, entrega y ciudad", () => {
    const errores = validarPaso3(crearDatosPaso3Inicial());
    expect(Object.keys(errores).sort()).toEqual(
      ["ciudad", "modalidad", "tipoEntrega"].sort(),
    );
  });

  it("acepta un anuncio de venta completo", () => {
    expect(esPaso3Completo(valido())).toBe(true);
  });

  describe("precio (CA1)", () => {
    it("es obligatorio en Venta y Trade/Venta", () => {
      expect(validarPaso3(valido({ precio: "" })).precio).toBe(
        "Ingrese el precio",
      );
      expect(
        validarPaso3(valido({ modalidad: "VentaTrade", precio: "" })).precio,
      ).toBe("Ingrese el precio");
    });

    it("no se exige ni se valida si la modalidad es solo Trade", () => {
      const datos = valido({
        modalidad: "Trade",
        precio: "abc",
        metodosPago: [],
      });
      expect(validarPaso3(datos).precio).toBeUndefined();
      expect(esPaso3Completo(datos)).toBe(true);
    });

    it("debe ser mayor que 0 y tener máximo 2 decimales", () => {
      expect(validarPaso3(valido({ precio: "0" })).precio).toBe(
        "El precio debe ser mayor que 0",
      );
      expect(validarPaso3(valido({ precio: "10.999" })).precio).toMatch(
        /precio válido/,
      );
      expect(
        validarPaso3(valido({ precio: "L 3,500.00" })).precio,
      ).toBeUndefined();
    });
  });

  describe("modalidad (CA2)", () => {
    it("es obligatoria", () => {
      expect(validarPaso3(valido({ modalidad: null })).modalidad).toBe(
        "Seleccione la modalidad",
      );
    });
  });

  describe("pagos y entrega (CA3)", () => {
    it("pide al menos un método de pago si hay venta, pero no en Trade", () => {
      expect(validarPaso3(valido({ metodosPago: [] })).metodosPago).toBe(
        "Seleccione al menos un método de pago",
      );
      expect(
        validarPaso3(valido({ modalidad: "Trade", metodosPago: [] }))
          .metodosPago,
      ).toBeUndefined();
    });

    it("pide al menos un tipo de entrega y la ciudad (máx. 80)", () => {
      expect(validarPaso3(valido({ tipoEntrega: [] })).tipoEntrega).toBe(
        "Seleccione al menos un tipo de entrega",
      );
      expect(validarPaso3(valido({ ciudad: "  " })).ciudad).toBe(
        "Ingrese la ciudad",
      );
      expect(validarPaso3(valido({ ciudad: "x".repeat(81) })).ciudad).toMatch(
        /80/,
      );
    });

    it("exige el costo de envío solo con encomienda", () => {
      expect(validarPaso3(valido()).costoEnvio).toBeUndefined();
      const conEncomienda = valido({ tipoEntrega: ["Encomienda"] });
      expect(validarPaso3(conEncomienda).costoEnvio).toBe(
        "Ingrese el costo del envío",
      );
      expect(
        validarPaso3({ ...conEncomienda, costoEnvio: "0" }).costoEnvio,
      ).toBeUndefined();
      expect(
        validarPaso3({ ...conEncomienda, costoEnvio: "-1" }).costoEnvio,
      ).toMatch(/costo válido/);
    });
  });

  describe("descripción (CA4)", () => {
    it("admite hasta 1000 caracteres", () => {
      expect(
        validarPaso3(valido({ descripcion: "a".repeat(1000) })).descripcion,
      ).toBeUndefined();
      expect(
        validarPaso3(valido({ descripcion: "a".repeat(1001) })).descripcion,
      ).toMatch(/1000/);
    });
  });
});
