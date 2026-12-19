const HIGHLIGHTS = [
  {
    href: "#fahrt",
    title: "Durch die Röhre",
    text: "Scrollen ist der Gashebel. Die Kamera fliegt an Ringen und japanischen Toren vorbei.",
    cta: "Fahrt starten",
  },
  {
    href: "#reaktion",
    title: "Den Ball reizen",
    text: "Zeiger drauf oder Finger drauf. Der Ball antwortet mit einer Feder, nicht mit einem festen Zeitplan.",
    cta: "Ball antippen",
  },
  {
    href: "#karussell",
    title: "Modelle werfen",
    text: "Zieh das Karussell an. Lässt du los, dreht es mit Schwung weiter und rastet beim nächsten Modell ein.",
    cta: "Karussell öffnen",
  },
] as const;

const MARQUEE = [
  "Three.js",
  "React Three Fiber",
  "Drei",
  "WebGL",
  "Next.js",
  "TypeScript",
  "Pointer Events",
  "CSS",
] as const;

function ArrowUpRight() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M5 15 15 5M7 5h8v8"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Star() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 0c.5 4.5 3 7 8 8-5 1-7.5 3.5-8 8-.5-4.5-3-7-8-8 5-1 7.5-3.5 8-8Z" fill="currentColor" />
    </svg>
  );
}

function MarqueeGroup({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="band__group" aria-hidden={hidden || undefined}>
      {MARQUEE.map((item) => (
        <span className="band__item" key={item}>
          {item}
          <Star />
        </span>
      ))}
    </div>
  );
}

export default function Idea() {
  return (
    <>
      <section id="uebersicht" className="idea" aria-labelledby="idea-title">
        <div className="shell idea__grid">
          <div className="idea__head">
            <p className="sectionLabel">Was du hier machen kannst</p>
            <h2 id="idea-title">
              Kein Video.
              <span>Kein Bild.</span>
            </h2>
          </div>

          <div className="idea__body">
            <p className="idea__lead">
              Was du hier siehst, rechnet dein Browser in jedem Frame neu. Deshalb
              kannst du es drehen, werfen und mitten in der Bewegung stoppen. Drei
              Sachen solltest du ausprobiert haben:
            </p>

            <div className="idea__list">
              {HIGHLIGHTS.map((item) => (
                <a className="ideaItem" href={item.href} key={item.href}>
                  <span className="ideaItem__title">{item.title}</span>
                  <span className="ideaItem__desc">{item.text}</span>
                  <span className="ideaItem__cta">
                    {item.cta}
                    <ArrowUpRight />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="band" aria-label="Technik auf dieser Seite">
        <div className="band__track">
          <MarqueeGroup />
          <MarqueeGroup hidden />
        </div>
      </div>
    </>
  );
}
