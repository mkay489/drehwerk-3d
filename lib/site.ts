export const SITE = {
  name: "Drehwerk",
  title: "Drehwerk – 3D zum Anfassen",
  description:
    "Ein 3D-Spielplatz im Browser: Dreh den Kristall, flieg durch die Röhre, reiz den Ball und wirf vier Modelle an. Gebaut mit Three.js, React Three Fiber und prozeduraler Geometrie.",
  repo: "https://github.com/mkay489/drehwerk-3d",
  issues: "https://github.com/mkay489/drehwerk-3d/issues/new",
  githubProfile: "https://github.com/mkay489",
} as const;

export const NAV_LINKS = [
  { href: "#fahrt", label: "Fahrt" },
  { href: "#reaktion", label: "Reaktion" },
  { href: "#karussell", label: "Karussell" },
  { href: "#entstehung", label: "Entstehung" },
  { href: "#interaktion", label: "Interaktion" },
  { href: "#kontakt", label: "Kontakt" },
] as const;

export const MODELS = [
  {
    id: "kristall",
    name: "Kristall",
    tag: "Der Klassiker",
    description:
      "Sechs Flächen, ein leuchtender Kern und zwei Ringe, die nie ganz stillstehen.",
  },
  {
    id: "torii",
    name: "Torii",
    tag: "Das Tor",
    description:
      "Zwei Pfosten, zwei Balken, ein Licht in der Mitte. Gebaut aus Zylindern und Quadern.",
  },
  {
    id: "flipper",
    name: "Flipper",
    tag: "Der Automat",
    description:
      "Spielfeld, drei Bumper, zwei Flipper und eine Kugel aus Metall. Schräg gekippt, damit du alles siehst.",
  },
  {
    id: "ufo",
    name: "Ufo",
    tag: "Der Besucher",
    description:
      "Untertasse, Kuppel und ein Ring aus Licht. Es schwebt, weil es das kann.",
  },
] as const;
