import { hayErroresLogin, validarLogin } from "./reglasLogin";

describe("reglasLogin", () => {
  it("exige identificador y contraseña cuando están vacíos", () => {
    const errores = validarLogin({ identificador: "   ", contrasena: "" });

    expect(errores.identificador).toBe(
      "Ingrese su correo electrónico o nombre de usuario.",
    );
    expect(errores.contrasena).toBe("Ingrese su contraseña.");
    expect(hayErroresLogin(errores)).toBe(true);
  });

  it("acepta correo o nombre de usuario junto con contraseña", () => {
    const conCorreo = validarLogin({
      identificador: "ash@cardzone.hn",
      contrasena: "Password123",
    });
    const conUsuario = validarLogin({
      identificador: "AshKetchum",
      contrasena: "Password123",
    });

    expect(hayErroresLogin(conCorreo)).toBe(false);
    expect(hayErroresLogin(conUsuario)).toBe(false);
  });
});
