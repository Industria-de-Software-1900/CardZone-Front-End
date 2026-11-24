import React from "react";
import { Text, TextInput } from "react-native";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { ok } from "../../../../core/result/Result";
import { CerrarSesion } from "../../application/CerrarSesion";
import { IniciarSesion } from "../../application/IniciarSesion";
import { ListarCiudades } from "../../application/ListarCiudades";
import { ObtenerSesion } from "../../application/ObtenerSesion";
import { RegistrarCuenta } from "../../application/RegistrarCuenta";
import type { SesionAutenticada } from "../../domain/entities/Login";
import type { CuentaRepository } from "../../domain/repositories/CuentaRepository";
import type { SesionStorageRepository } from "../../domain/repositories/SesionStorageRepository";
import { DependenciasAuthProvider } from "../DependenciasAuth";
import { LoginScreen } from "./LoginScreen";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
}));

function extraerTextoNodo(children: unknown): string {
  return Array.isArray(children) ? children.join("") : String(children ?? "");
}

function extraerTextos(tree: ReactTestRenderer): string[] {
  return tree.root
    .findAllByType(Text)
    .map((node) => extraerTextoNodo(node.props.children));
}

function buscarBotonPorTexto(tree: ReactTestRenderer, texto: string) {
  const coincidencias = tree.root.findAll(
    (node) =>
      typeof node.props?.onPress === "function" &&
      node
        .findAllByType(Text)
        .some((t) => extraerTextoNodo(t.props.children).trim() === texto),
  );
  return coincidencias[0];
}

describe("LoginScreen", () => {
  it("renderiza Correo / Usuario, contraseña con mostrar/ocultar, enlaces y redirige a Explorar", async () => {
    const storage: SesionStorageRepository = {
      guardar: jest.fn(),
      obtener: jest.fn().mockResolvedValue(null),
      limpiar: jest.fn(),
    };
    const cuentaRepo: CuentaRepository = {
      registrar: jest.fn().mockResolvedValue(ok({ id: "1" })),
      iniciarSesion: jest.fn().mockResolvedValue(
        ok({
          token: "tok-1",
          refreshToken: "ref-1",
        } satisfies SesionAutenticada),
      ),
    };
    const dependencias = {
      registrarCuenta: new RegistrarCuenta(cuentaRepo),
      iniciarSesion: new IniciarSesion(cuentaRepo, storage),
      cerrarSesion: new CerrarSesion(storage),
      obtenerSesion: new ObtenerSesion(storage),
      listarCiudades: new ListarCiudades({
        listar: jest.fn().mockResolvedValue(ok([])),
      }),
    };

    const navigation = {
      navigate: jest.fn(),
      reset: jest.fn(),
    };

    let tree!: ReactTestRenderer;
    act(() => {
      tree = create(
        <DependenciasAuthProvider dependencias={dependencias}>
          <LoginScreen
            navigation={navigation as never}
            route={{ key: "Login", name: "Login" } as never}
          />
        </DependenciasAuthProvider>,
      );
    });

    const textos = extraerTextos(tree);
    expect(textos).toContain("Correo / Usuario");
    expect(textos).toContain("Contraseña");
    expect(textos).toContain("Crear cuenta");
    expect(textos).toContain("Recuperar cuenta");

    // Verificar alternancia Mostrar / Ocultar contraseña
    const inputs = tree.root.findAllByType(TextInput);
    const inputIdentificador = inputs.find(
      (i) => i.props.placeholder === "usuario@gmail.com",
    )!;
    const inputPassword = inputs.find(
      (i) => i.props.placeholder === "*********",
    )!;
    expect(inputPassword.props.secureTextEntry).toBe(true);

    const botonMostrar = buscarBotonPorTexto(tree, "Mostrar");
    expect(botonMostrar).toBeDefined();
    act(() => {
      botonMostrar.props.onPress();
    });
    expect(inputPassword.props.secureTextEntry).toBe(false);

    // Verificar enlaces a Crear cuenta y Recuperar cuenta
    const linkCrear = buscarBotonPorTexto(tree, "Crear cuenta");
    const linkRecuperar = buscarBotonPorTexto(tree, "Recuperar cuenta");
    expect(linkCrear).toBeDefined();
    expect(linkRecuperar).toBeDefined();

    act(() => {
      linkCrear.props.onPress();
      linkRecuperar.props.onPress();
    });
    expect(navigation.navigate).toHaveBeenCalledWith("Registro");
    expect(navigation.navigate).toHaveBeenCalledWith("RecuperarCuenta");

    // Verificar inicio de sesión exitoso -> guarda tokens y redirige a Explorar
    act(() => {
      inputIdentificador.props.onChangeText("ash@cardzone.hn");
      inputPassword.props.onChangeText("Clave1234");
    });

    const botonSubmit = buscarBotonPorTexto(tree, "Iniciar Sesión");
    expect(botonSubmit).toBeDefined();

    await act(async () => {
      await botonSubmit.props.onPress();
    });

    expect(storage.guardar).toHaveBeenCalledWith({
      token: "tok-1",
      refreshToken: "ref-1",
    });
    expect(navigation.reset).toHaveBeenCalledWith({
      index: 0,
      routes: [{ name: "Explorar" }],
    });
  });
});
