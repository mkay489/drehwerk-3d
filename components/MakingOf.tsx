import { SITE } from "@/lib/site";

const STEPS = [
  {
    title: "Richtung",
    skills: ["taste-skill"],
    text: "Erst die Frage: Was soll nach drei Sekunden klar sein? Antwort: Hier kann man Dinge anfassen. Daraus kamen die große Überschrift, der Kristall als Blickfang, viel heller Raum und ein harter Wechsel zu Dunkel und Blau weiter unten.",
  },
  {
    title: "Texte",
    skills: ["taste-copywriting"],
    text: "Jeder Satz sagt, was du tun kannst und was dann passiert. Buttons nennen die Handlung: „Fahrt starten“, „Ball anstupsen“, „Modell wählen“. Keine Platzhalter, keine erfundenen Zahlen.",
  },
  {
    title: "Bewegung",
    skills: ["emil-design-eng", "interrupt-ui"],
    text: "Knöpfe drücken sich beim Klick zusammen. Menü, Karten und Texte nutzen CSS-Transitions statt Keyframes, damit sie mitten in der Bewegung umdrehen können. Ball und Karussell starten jede Änderung beim aktuellen Wert und addieren neuen Schwung.",
  },
  {
    title: "Bibliotheken",
    skills: ["ask-emil", "pick-ui-library"],
    text: "ask-emil schickt uns für dieses Projekt zu taste-skill, pick-ui-library und interrupt-ui. Für 3D sind Three.js, React Three Fiber und Drei gesetzt. Für Menü und Knöpfe reicht eigenes CSS, für die eine Feder im Labor ein kurzer eigener Feder-Rechner. Deshalb kommt Motion nicht dazu.",
    note: "Der Skill gestures war in dieser Umgebung nicht installiert. Die Gesten-Regeln – Pointer Capture, nur ein Finger, Trägheit beim Loslassen – kommen deshalb direkt aus emil-design-eng.",
  },
  {
    title: "Prüfung & Deploy",
    skills: ["impeccable"],
    text: "Zum Schluss heißt es bei 320, 390 und 1440 Pixel hinschauen: Lesbarkeit, Abstände, Kontrast, Fokus, Konsolenfehler. Danach laufen Typecheck und Build. Der Code geht zu GitHub, Vercel baut ihn und liefert die Live-Adresse.",
  },
] as const;

const FLOW = [
  { name: "GitHub", strong: "Code", text: "Repo mkay489/drehwerk-3d" },
  { name: "Vercel", strong: "Build", text: "installiert, baut, veröffentlicht" },
  { name: "Browser", strong: "3D", text: "Three.js läuft bei dir" },
] as const;

export default function MakingOf() {
  return (
    <section id="entstehung" className="making" aria-labelledby="making-title">
      <div className="shell">
        <header className="making__head">
          <div>
            <p className="sectionLabel">So entsteht die Seite</p>
            <h2 id="making-title">Erst denken, dann bauen, dann prüfen.</h2>
          </div>
          <p className="making__lead">
            Kein Baukasten von der Stange. Fünf Schritte von der ersten Idee bis zur
            Live-Adresse – und an jedem Schritt ein Skill, der wirklich etwas geändert
            hat.
          </p>
        </header>

        <ol className="steps">
          {STEPS.map((step) => (
            <li className="step" key={step.title}>
              <div className="step__side">
                <h3>{step.title}</h3>
                <div className="step__chips" aria-label={`Benutzte Skills: ${step.skills.join(", ")}`}>
                  {step.skills.map((skill) => (
                    <span className="chip" key={skill}>
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
              <div className="step__body">
                <p>{step.text}</p>
                {"note" in step && step.note ? <p className="step__note">{step.note}</p> : null}
              </div>
            </li>
          ))}
        </ol>

        <aside className="pipeline" aria-labelledby="pipeline-title">
          <div className="pipeline__head">
            <p className="pipeline__label">Aus der Werkstatt</p>
            <h3 id="pipeline-title">Vom Code zur Live-Adresse.</h3>
            <p>
              GitHub hält den Code. Vercel installiert die Pakete, baut die Seite und
              liefert sie an deinen Browser aus.
            </p>
          </div>

          <ol className="flow">
            {FLOW.map((item) => (
              <li className="flow__item" key={item.name}>
                <span className="flow__name">{item.name}</span>
                <strong>{item.strong}</strong>
                <span className="flow__text">{item.text}</span>
              </li>
            ))}
          </ol>

          <div className="pipeline__foot">
            <a className="btn btn--sun btn--compact" href={SITE.repo} target="_blank" rel="noreferrer">
              Repo auf GitHub öffnen
              <span className="sr-only"> (öffnet in einem neuen Tab)</span>
            </a>
            <p>
              Figma und Canva waren verfügbar, wurden aber nicht gebraucht: Das Logo
              ist ein kleines SVG, alle Modelle sind Code.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
