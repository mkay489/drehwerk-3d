"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { clamp } from "@/lib/drag";
import { useInView, usePrefersReducedMotion } from "@/lib/hooks";
import { SceneBoundary, SceneLoading } from "./SceneBoundary";

const RideScene = dynamic(() => import("./three/RideScene"), {
  ssr: false,
  loading: () => <SceneLoading label="Kamera startet …" />,
});

const STAGES = [
  {
    step: "Start",
    title: "Scrollen ist der Gashebel.",
    text: "Beweg dein Mausrad oder wisch mit dem Finger nach oben. Die Kamera fliegt von allein los – ganz ohne Klick.",
  },
  {
    step: "Mitte",
    title: "Jedes Tor ist gebaut, nicht geladen.",
    text: "Ringe, japanische Tore und Kristalle bestehen aus einfachen Formen: Zylinder, Quader, Ringe. Keine Modelldatei wird heruntergeladen.",
  },
  {
    step: "Ziel",
    title: "Am Ende wartet die Sonne.",
    text: "Hinter dem großen Tor leuchtet der Kern. Du kannst jederzeit zurückscrollen – die Kamera dreht direkt um.",
  },
] as const;

export default function ScrollRide() {
  const reduced = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef(0);
  const finalProgressRef = useMemo(() => ({ current: 1 }), []);
  const { ref: viewRef, inView } = useInView<HTMLDivElement>("260px");
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (reduced) return;
    let raf = 0;

    const update = () => {
      raf = 0;
      const section = sectionRef.current;
      const sticky = stickyRef.current;
      if (!section || !sticky) return;

      const rect = section.getBoundingClientRect();
      const travel = Math.max(1, rect.height - sticky.offsetHeight);
      const p = clamp(-rect.top / travel, 0, 1);
      progressRef.current = p;

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
      const next = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
      setStage((prev) => (prev === next ? prev : next));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduced]);

  if (reduced) {
    return (
      <section id="fahrt" className="ride ride--static" aria-labelledby="ride-title">
        <div className="ride__sticky ride__sticky--static">
          <div ref={viewRef} className="ride__canvas">
            <SceneBoundary>
              <RideScene progressRef={finalProgressRef} active={inView} />
            </SceneBoundary>
          </div>
          <div className="ride__vignette" aria-hidden="true" />
          <div className="ride__content">
            <div className="shell ride__contentInner">
              <div className="ride__top">
                <p className="ride__kicker">Scroll-Fahrt · Kamera am Ziel</p>
                <p className="ride__note">Bewegung reduziert: Die Fahrt steht still.</p>
              </div>
              <div className="ride__stages ride__stages--static">
                <h2 id="ride-title" className="sr-only">
                  Die Scroll-Fahrt in drei Schritten
                </h2>
                {STAGES.map((s) => (
                  <div key={s.step} className="ride__stage ride__stage--static">
                    <p className="ride__step">{s.step}</p>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                ))}
              </div>
              <div className="ride__rail ride__rail--static" aria-hidden="true">
                <span style={{ transform: "scaleX(1)" }} />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="fahrt" ref={sectionRef} className="ride" aria-labelledby="ride-title">
      <div ref={stickyRef} className="ride__sticky">
        <div ref={viewRef} className="ride__canvas">
          <SceneBoundary>
            <RideScene progressRef={progressRef} active={inView} />
          </SceneBoundary>
        </div>
        <div className="ride__vignette" aria-hidden="true" />

        <div className="ride__content">
          <div className="shell ride__contentInner">
            <div className="ride__top">
              <p className="ride__kicker">Scroll-Fahrt</p>
              <p className="ride__note">Die Kamera folgt deinem Scroll</p>
            </div>

            <p className="sr-only">
              Scroll-Fahrt in drei Schritten: Start: Scrollen ist der Gashebel. Mitte: Jedes Tor ist
              gebaut, nicht geladen. Ziel: Am Ende wartet die Sonne.
            </p>

            <div>
              <div className="ride__stages">
                {STAGES.map((s, i) => (
                  <div
                    key={s.step}
                    className={`ride__stage${stage === i ? " is-active" : ""}`}
                    aria-hidden={stage !== i}
                  >
                    <p className="ride__step">{s.step}</p>
                    <h2 id={i === 0 ? "ride-title" : undefined}>{s.title}</h2>
                    <p>{s.text}</p>
                  </div>
                ))}
              </div>

              <div className="ride__bottom" aria-hidden="true">
                <div className="ride__rail">
                  <span ref={barRef} />
                </div>
                <div className="ride__hint">
                  <span>Start</span>
                  <span>Scrollen bewegt die Kamera</span>
                  <span>Ziel</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
