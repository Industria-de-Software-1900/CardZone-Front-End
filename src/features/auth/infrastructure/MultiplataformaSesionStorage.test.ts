import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { MultiplataformaSesionStorage } from "./MultiplataformaSesionStorage";

jest.mock("expo-secure-store", () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

describe("MultiplataformaSesionStorage", () => {
  const originalOS = Platform.OS;

  afterEach(async () => {
    jest.clearAllMocks();
    Object.defineProperty(Platform, "OS", {
      value: "web",
      configurable: true,
    });
    await new MultiplataformaSesionStorage().limpiar();
    Object.defineProperty(Platform, "OS", {
      value: originalOS,
      configurable: true,
    });
  });

  it("en Android persiste, lee y borra tokens usando SecureStore", async () => {
    Object.defineProperty(Platform, "OS", {
      value: "android",
      configurable: true,
    });
    const storage = new MultiplataformaSesionStorage();
    const sesion = {
      token: "jwt-acceso",
      refreshToken: "jwt-refresh",
      usuario: "Red",
    };

    await storage.guardar(sesion);
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
      "cardzone_sesion_activa",
      JSON.stringify(sesion),
    );

    (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce(
      JSON.stringify(sesion),
    );
    await expect(storage.obtener()).resolves.toEqual(sesion);

    await storage.limpiar();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(
      "cardzone_sesion_activa",
    );
  });

  it("en Web guarda en memoria protegida sin usar SecureStore ni storage visible", async () => {
    Object.defineProperty(Platform, "OS", {
      value: "web",
      configurable: true,
    });
    const storage = new MultiplataformaSesionStorage();
    const sesion = {
      token: "jwt-web-secreto",
      refreshToken: "jwt-web-refresh",
    };

    await storage.guardar(sesion);

    expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
    if (typeof globalThis.localStorage !== "undefined") {
      expect(
        globalThis.localStorage.getItem("cardzone_sesion_activa"),
      ).toBeNull();
    }
    await expect(storage.obtener()).resolves.toEqual(sesion);

    await storage.limpiar();
    await expect(storage.obtener()).resolves.toBeNull();
  });
});
