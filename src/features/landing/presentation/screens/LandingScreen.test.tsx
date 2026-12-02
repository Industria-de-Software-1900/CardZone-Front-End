import React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { act, create, type ReactTestInstance } from "react-test-renderer";
import { LandingScreen } from "./LandingScreen";
import type { LandingAssets } from "../assets/landingAssets";

jest.mock("@expo/vector-icons", () => ({
  Ionicons: () => null,
  MaterialCommunityIcons: () => null,
}));

jest.mock("expo-linear-gradient", () => {
  const ReactActual = jest.requireActual("react");
  const { View } = jest.requireActual("react-native");
  return {
    LinearGradient: ({ children, ...props }: Record<string, unknown>) =>
      ReactActual.createElement(View, props, children),
  };
});

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const MOCK_IMAGE = { uri: "https://cardzone.test/image.png" };

const MOCK_ASSETS: LandingAssets = {
  heroCard: MOCK_IMAGE,
  logo: MOCK_IMAGE,
  missionBackground: MOCK_IMAGE,
  exploreScreenshot: MOCK_IMAGE,
  trustIllustration: MOCK_IMAGE,
  trustAvatar: MOCK_IMAGE,
  platformFeatures: Array(6).fill(MOCK_IMAGE),
  platformBanners: Array(3).fill(MOCK_IMAGE),
  sellStore: MOCK_IMAGE,
  joinBackground: MOCK_IMAGE,
};

function findButtonByText(
  root: ReactTestInstance,
  textMatch: string,
): ReactTestInstance | undefined {
  return root.findAll(
    (node) =>
      node.props?.accessibilityRole === "button" &&
      node
        .findAll(
          (child) =>
            typeof child.props?.children === "string" ||
            Array.isArray(child.props?.children),
        )
        .some((child) => {
          const val = Array.isArray(child.props.children)
            ? child.props.children.join("")
            : String(child.props.children);
          return val.includes(textMatch);
        }),
  )[0];
}

describe("LandingScreen", () => {
  it("renderiza las secciones principales y navega a Registro y Login", () => {
    const navigate = jest.fn();
    const navigation = { navigate } as unknown as React.ComponentProps<
      typeof LandingScreen
    >["navigation"];
    const route = {
      key: "Landing-1",
      name: "Landing" as const,
    } as React.ComponentProps<typeof LandingScreen>["route"];

    let tree!: ReturnType<typeof create>;
    act(() => {
      tree = create(
        <SafeAreaProvider
          initialMetrics={{
            frame: { x: 0, y: 0, width: 1200, height: 800 },
            insets: { top: 0, left: 0, right: 0, bottom: 0 },
          }}
        >
          <LandingScreen
            navigation={navigation}
            route={route}
            assets={MOCK_ASSETS}
          />
        </SafeAreaProvider>,
      );
    });

    const createAccountBtn = findButtonByText(tree.root, "Crear cuenta ahora");
    expect(createAccountBtn).toBeDefined();

    act(() => {
      createAccountBtn?.props.onPress();
    });
    expect(navigate).toHaveBeenCalledWith("Registro");

    const publishBtn = findButtonByText(tree.root, "Publicar");
    expect(publishBtn).toBeDefined();
    act(() => {
      publishBtn?.props.onPress();
    });
    expect(navigate).toHaveBeenCalledWith("Registro");

    // En móvil el botón de Iniciar Sesión está dentro del menú desplegable
    const menuBtn = tree.root.find(
      (node) => node.props?.accessibilityLabel === "Abrir menú de navegación",
    );
    act(() => {
      menuBtn.props.onPress();
    });

    const loginBtn = findButtonByText(tree.root, "Iniciar Sesión");
    expect(loginBtn).toBeDefined();
    act(() => {
      loginBtn?.props.onPress();
    });
    expect(navigate).toHaveBeenCalledWith("Login");
  });
});
