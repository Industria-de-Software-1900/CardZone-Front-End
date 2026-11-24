import type { DatosRegistro } from "../entities/Registro";
import {
  hayErrores,
  normalizarDigitosTelefono,
  normalizarRegistro,
  requisitosContrasena,
  validarCampo,
  validarRegistro,
} from "./reglasRegistro";

const ciudad = { id: "c1", nombre: "La Ceiba", departamento: "Atlántida" };

const validos: DatosRegistro = {
  usuario: "Carlos_99",
  correo: "Carlos@Mail.com",
  telefono: "99991234",
  ciudad,
  contrasena: "Clave1234",
  confirmarContrasena: "Clave1234",
};

describe("reglas de registro", () => {
  it("acepta datos válidos", () => {
    expect(hayErrores(validarRegistro(validos))).toBe(false);
  });

  it.each([
    ["", "Ingrese un nombre de usuario"],
    ["ab", "Debe tener al menos 3 caracteres"],
    ["a".repeat(31), "Debe tener 30 caracteres como máximo"],
    ["carlos mejia", "Use solo letras, números, punto o guion bajo"],
    ["carlos@", "Use solo letras, números, punto o guion bajo"],
  ])("rechaza el usuario «%s»", (usuario, mensaje) => {
    expect(validarCampo("usuario", { ...validos, usuario })).toBe(mensaje);
  });

  it.each(["", "sin-arroba", "a@b", "a b@c.com"])(
    "rechaza el correo «%s»",
    (correo) => {
      expect(validarCampo("correo", { ...validos, correo })).toBeDefined();
    },
  );

  it("exige 8 dígitos en el teléfono", () => {
    expect(
      validarCampo("telefono", { ...validos, telefono: "9999123" }),
    ).toBeDefined();
    expect(
      validarCampo("telefono", { ...validos, telefono: "" }),
    ).toBeDefined();
    expect(validarCampo("telefono", validos)).toBeUndefined();
  });

  it("normaliza teléfonos pegados con prefijo, espacios o guiones", () => {
    expect(normalizarDigitosTelefono("9999-1234")).toBe("99991234");
    expect(normalizarDigitosTelefono("+504 9999 1234")).toBe("99991234");
    expect(normalizarDigitosTelefono("50499991234")).toBe("99991234");
    expect(normalizarDigitosTelefono("999912345678")).toBe("99991234");
  });

  it("exige ciudad", () => {
    expect(validarCampo("ciudad", { ...validos, ciudad: null })).toBe(
      "Seleccione su ciudad",
    );
  });

  it("exige contraseña de 8+ caracteres con letra y número", () => {
    const casos = ["corta1", "sololetrasaa", "12345678"];
    for (const contrasena of casos) {
      expect(
        validarCampo("contrasena", { ...validos, contrasena }),
      ).toBeDefined();
    }
    expect(requisitosContrasena("Clave1234").every((r) => r.cumple)).toBe(true);
    expect(requisitosContrasena("abc").map((r) => r.cumple)).toEqual([
      false,
      true,
      false,
    ]);
  });

  it("exige que la confirmación coincida", () => {
    expect(
      validarCampo("confirmarContrasena", {
        ...validos,
        confirmarContrasena: "otra",
      }),
    ).toBe("Las contraseñas no coinciden");
  });

  it("normaliza: usuario recortado, correo en minúsculas, teléfono E.164 y contraseña intacta", () => {
    const cuenta = normalizarRegistro(
      { ...validos, usuario: "  Carlos_99 ", contrasena: " Clave1234 " },
      ciudad,
    );
    expect(cuenta).toEqual({
      usuario: "Carlos_99",
      correo: "carlos@mail.com",
      telefono: "+50499991234",
      ciudad,
      contrasena: " Clave1234 ",
    });
  });
});
