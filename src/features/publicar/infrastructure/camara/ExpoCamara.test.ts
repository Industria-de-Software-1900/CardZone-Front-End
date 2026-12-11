import * as ImagePicker from "expo-image-picker";
import { ExpoCamara } from "./ExpoCamara";

jest.mock("expo-image-picker", () => ({
  requestCameraPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

const picker = ImagePicker as jest.Mocked<typeof ImagePicker>;

const asset = {
  uri: "file:///frente.jpg",
  fileName: "frente.jpg",
  mimeType: "image/jpeg",
  fileSize: 2048,
  width: 100,
  height: 100,
} as ImagePicker.ImagePickerAsset;

const permiso = (granted: boolean) =>
  ({ granted }) as ImagePicker.CameraPermissionResponse;

describe("ExpoCamara (móvil)", () => {
  beforeEach(() => jest.clearAllMocks());

  it("permite tomar foto fuera de web", () => {
    expect(new ExpoCamara().puedeTomarFoto).toBe(true);
  });

  it("sin permiso de cámara no abre la cámara", async () => {
    picker.requestCameraPermissionsAsync.mockResolvedValue(permiso(false));

    const resultado = await new ExpoCamara().tomarFoto();

    expect(resultado).toEqual({ ok: false, error: "sin-permiso" });
    expect(picker.launchCameraAsync).not.toHaveBeenCalled();
  });

  it("con permiso devuelve la foto tomada, solo imágenes", async () => {
    picker.requestCameraPermissionsAsync.mockResolvedValue(permiso(true));
    picker.launchCameraAsync.mockResolvedValue({
      canceled: false,
      assets: [asset],
    });

    const resultado = await new ExpoCamara().tomarFoto();

    expect(resultado).toEqual({
      ok: true,
      value: {
        uri: "file:///frente.jpg",
        nombre: "frente.jpg",
        mimeType: "image/jpeg",
        tamanoBytes: 2048,
      },
    });
    expect(picker.launchCameraAsync).toHaveBeenCalledWith(
      expect.objectContaining({ mediaTypes: ["images"] }),
    );
  });

  it("si el usuario cancela devuelve null", async () => {
    picker.launchImageLibraryAsync.mockResolvedValue({
      canceled: true,
      assets: null,
    });
    expect(await new ExpoCamara().elegirImagen()).toEqual({
      ok: true,
      value: null,
    });
  });

  it("si el selector falla devuelve no-disponible", async () => {
    picker.launchImageLibraryAsync.mockRejectedValue(new Error("boom"));
    expect(await new ExpoCamara().elegirImagen()).toEqual({
      ok: false,
      error: "no-disponible",
    });
  });
});
