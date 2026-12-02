export interface ResenaPerfil {
  id: string;
  autor: string;
  estrellas: number; // 1 a 5
  comentario: string;
}

export interface PublicacionPerfil {
  id: string;
  titulo: string;
  precioLps: number;
  imagenUrl: string;
  estado?: "Activo" | "Pausado";
}

export interface DatosPerfilCompleto {
  idUsuario: string;
  nombreCompleto: string;
  iniciales: string;
  avatarUrl?: string;
  ciudad: string;
  fechaRegistro: string;
  descripcion: string;
  reputacion: number;
  ventasMes: number;
  tradesMes: number;
  esPremium: boolean;
  resenas: ResenaPerfil[];
  publicaciones: PublicacionPerfil[];
}

export const CIUDADES_DISPONIBLES: string[] = [
  "Tegucigalpa",
  "San Pedro Sula",
  "La Ceiba",
  "Choluteca",
  "Comayagua",
];

export const PERFIL_MOCK_INICIAL: DatosPerfilCompleto = {
  idUsuario: "usr-me",
  nombreCompleto: "Juan Jose Galvez",
  iniciales: "JG",
  avatarUrl: undefined,
  ciudad: "Tegucigalpa",
  fechaRegistro: "Enero 2025",
  descripcion:
    "Coleccionista de TCG y anime. Entregas presenciales en puntos seguros o envíos coordinados.",
  reputacion: 4.9,
  ventasMes: 50,
  tradesMes: 4,
  esPremium: false,
  resenas: [
    {
      id: "rev-1",
      autor: "RicardoLoofy78",
      estrellas: 4,
      comentario:
        "Excelente precio y calidad verificada, entregas a tiempo y en lugares seguros",
    },
    {
      id: "rev-2",
      autor: "JYughiOhh88",
      estrellas: 4,
      comentario:
        "Entregas y precios justos, entregas a tiempo y en lugares seguros",
    },
    {
      id: "rev-3",
      autor: "User123.4",
      estrellas: 4,
      comentario:
        "Envios a tiempo y con confianza entregas a tiempo y en lugares seguros",
    },
  ],
  publicaciones: [
    {
      id: "pub-1",
      titulo: "Monkey Luffy",
      precioLps: 2500.0,
      imagenUrl: "https://images.pokemontcg.io/sv3pt5/199_hires.png",
      estado: "Activo",
    },
    {
      id: "pub-2",
      titulo: "Son Goku Kaoiken",
      precioLps: 800.0,
      imagenUrl: "https://images.pokemontcg.io/swsh12pt5/GG70_hires.png",
      estado: "Activo",
    },
  ],
};

export const VENDEDOR_PUBLICO_MOCK: DatosPerfilCompleto = {
  idUsuario: "usr-vendedor-1",
  nombreCompleto: "RicardoLoofy78",
  iniciales: "RL",
  avatarUrl: undefined,
  ciudad: "San Pedro Sula",
  fechaRegistro: "Noviembre 2024",
  descripcion:
    "Vendedor de cartas foil y singles. Empaque con protector rígido y entregas coordinadas.",
  reputacion: 4.8,
  ventasMes: 32,
  tradesMes: 11,
  esPremium: true,
  resenas: [
    {
      id: "rev-v1",
      autor: "Juan Jose Galvez",
      estrellas: 5,
      comentario: "Carta en excelente estado y entrega puntual.",
    },
    {
      id: "rev-v2",
      autor: "JYughiOhh88",
      estrellas: 4,
      comentario: "Buen trato y precios justos en entregas seguras.",
    },
  ],
  publicaciones: [
    {
      id: "pub-v1",
      titulo: "Charizard ex Full Art",
      precioLps: 3200.0,
      imagenUrl: "https://images.pokemontcg.io/sv3pt5/199_hires.png",
      estado: "Activo",
    },
    {
      id: "pub-v2",
      titulo: "Lugia V Alt Art",
      precioLps: 4100.0,
      imagenUrl: "https://images.pokemontcg.io/swsh12pt5/GG70_hires.png",
      estado: "Activo",
    },
  ],
};
