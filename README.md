# Drehwerk – 3D zum Anfassen

Interaktive Demo-Website für Marlon: eine Landingpage mit vier echten 3D-Modellen, die im Browser gedreht, geworfen und angefasst werden können. Alle Modelle, Grafiken und Texte entstehen im Projekt – es gibt keine externen Bild-, Video- oder Modelldateien.

Live: <https://drehwerk-3d.vercel.app>

## Was die Seite kann

| Abschnitt | Was passiert |
| --- | --- |
| Hero | Ein schwebender Kristall mit Ringen und Begleitern. Ziehen mit Maus oder Finger, Schwung beim Loslassen, Tippen stößt an, drei Ansichten, Auto-Drehung, Pfeiltasten und Leertaste. |
| Überblick | „Kein Video. Kein Bild.“ mit drei Einstiegen und einem Laufband aus Techniknamen. |
| Scroll-Fahrt | Eine 300 vh hohe Strecke: Die Kamera fliegt beim Scrollen durch Ringe und Torii-Tore auf eine Sonne zu. Drei Textstationen blenden über. |
| Reaktionslabor | Ein Ball mit 26 Stacheln als Feder-System. Hover oder Tippen spannt ihn, Klicks addieren Schwung und wechseln die Farbe. Zwei Federstärken. |
| Modell-Karussell | Vier prozedurale Modelle (Kristall, Torii, Flipper, Ufo) auf einer Drehscheibe. Ziehen mit Schwung und Einrasten, Zurück/Weiter, Modellnamen, Pfeiltasten. |
| So entsteht die Seite | Fünf Bauschritte mit den tatsächlich benutzten Skills und eine Werkstatt-Karte zu GitHub und Vercel. |
| Interaktionslabor | Drei Gesten zum Selbsttesten: Puck mit Trägheit und Randabprall, unterbrechbarer Feder-Schalter, Hover-/Press-Karte. |
| Kontakt / Footer | GitHub-Repo und Issue-Link, Lizenzangaben. |

## Starten

```bash
npm install
npm run dev       # http://localhost:3000
npm run typecheck
npm run build
npm run start
```

Voraussetzungen: Node.js 20.9 oder neuer (entwickelt mit Node 24) und ein Browser mit WebGL.

## Technik

- Next.js 16 (App Router), React 19, TypeScript
- Three.js, `@react-three/fiber`, `@react-three/drei`
- Eigenes CSS mit Custom Properties; keine UI- oder CSS-Bibliothek
- Schriften lokal über `@fontsource-variable`: Space Grotesk und Manrope (SIL OFL 1.1)

### Aufbau

```text
app/                 layout.tsx, page.tsx, icon.svg
app/styles/          CSS-Module: base, header-hero, idea-ride, reaction-carousel, making, interaction, contact-responsive, motion
components/          Abschnitte (Hero, Idea, ScrollRide, ReactionLab, ModelCarousel, MakingOf, InteractionLab, SiteFooter, SiteHeader)
components/three/    Canvas-Szenen und prozedurale Modelle
lib/                 Texte, Hooks, Drag-Zustand, Feder-Parameter
```

Die 3D-Szenen werden mit `next/dynamic` und `ssr: false` geladen. Szenen außerhalb des Sichtbereichs wechseln auf `frameloop="never"`. `SceneBoundary` fängt WebGL-Fehler ab und zeigt einen lesbaren Hinweis.

### Modelle

Alle vier Modelle stehen in `components/three/models.tsx` und sind aus Grundkörpern gebaut:

- **Kristall:** Rotationskörper (`LatheGeometry`) mit sechs Seiten, flacher Schattierung, Kanten, leuchtendem Kern und zwei Ringen.
- **Torii:** Zylinder, Quader, Kugel-Laterne.
- **Flipper:** Korpus, Spielfeld, drei Bumper, Slingshots, Flipper, Kugel, Abschussrampe, Hinterkasten mit Leuchtpanel.
- **Ufo:** Untertasse, Kuppel, Lichtkegel, Orbit-Ring mit Begleitern.

## Skills, die angewendet wurden

- **taste-skill** – Richtung, Aufbau, acht Abschnitte, heller Redaktions-Look mit hartem Wechsel zu Dunkel und Kobalt, Finish.
- **taste-copywriting** – deutsche Texte in Du-Form, klare Button-Labels, keine Platzhalter oder erfundenen Zahlen.
- **emil-design-eng** – genaue Transition-Eigenschaften, `scale(0.97)` beim Drücken, Hover nur für feine Zeiger, Pointer Capture, ein Zeiger zur Zeit, Federn und Trägheit, reduzierte Bewegung.
- **interrupt-ui** – Menü, Karten, Ball, Karussell und Schalter wurden mitten in der Bewegung umgeschaltet; Federn lesen immer den aktuellen Wert.
- **impeccable** – Kritik- und Politur-Runde mit Browserprüfung bei 320, 390 und 1440 px, Fokus, Kontrast und Konsolenfehlern.
- **pick-ui-library** – Three.js/R3F/Drei sind für 3D gesetzt und stehen nicht auf der kuratierten Liste. Für DOM-UI kommt keine weitere Bibliothek dazu: CSS-Transitions für Menü und Karten, ein eigener kleiner Feder-Rechner für den Schalter.
- **ask-emil** – Routing zu taste-skill, pick-ui-library und interrupt-ui.
- **gestures** – war in der Skill-Liste dieser Umgebung nicht installiert. Die Gesten-Regeln stammen deshalb aus `emil-design-eng`.

## Apps

- **GitHub (`mkay489`):** Repository `drehwerk-3d` angelegt und den Code hochgeladen.
- **Vercel:** Projekt `drehwerk-3d` aus dem GitHub-Repo gebaut und unter der Live-Adresse veröffentlicht.
- **Figma / Canva:** verfügbar, aber nicht gebraucht. Logo, Sonne und Modelle sind Code.

## Lizenzen

- Projektcode: MIT (siehe `LICENSE`)
- Three.js: MIT
- React Three Fiber: MIT
- Drei: MIT
- Next.js: MIT
- React: MIT
- Space Grotesk, Manrope: SIL Open Font License 1.1
- 3D-Modelle und Grafiken: in diesem Projekt erstellt, keine externen Assets
