import { navegarDesdeBarraInferior } from "./useNavegacionInferior";

function falso() {
  const rutas: string[] = [];
  return {
    rutas,
    navigation: {
      navigate: (ruta: string) => {
        rutas.push(ruta);
      },
    },
  };
}

describe("navegarDesdeBarraInferior", () => {
  it("Inicio y Explorar no piden sesión", () => {
    const { rutas, navigation } = falso();
    navegarDesdeBarraInferior(navigation, false, "inicio");
    navegarDesdeBarraInferior(navigation, false, "explorar");
    expect(rutas).toEqual(["Inicio", "Explorar"]);
  });

  it("Vender y Mi Perfil llevan a Login sin sesión", () => {
    const { rutas, navigation } = falso();
    navegarDesdeBarraInferior(navigation, false, "vender");
    navegarDesdeBarraInferior(navigation, false, "perfil");
    expect(rutas).toEqual(["Login", "Login"]);
  });

  it("con sesión Vender abre Publicar y Mi Perfil abre Perfil o el panel propio", () => {
    const { rutas, navigation } = falso();
    navegarDesdeBarraInferior(navigation, true, "vender");
    navegarDesdeBarraInferior(navigation, true, "perfil");
    expect(rutas).toEqual(["PublicarPaso1", "Perfil"]);

    let panel = false;
    navegarDesdeBarraInferior(navigation, true, "perfil", () => (panel = true));
    expect(panel).toBe(true);
    expect(rutas).toHaveLength(2);
  });
});
