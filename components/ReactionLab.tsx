"use client";

import dynamic from "next/dynamic";
import { useState, type PointerEvent as ReactPointerEvent } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks";
import {
  MOODS,
  REACTION_MODES,
  REACTION_PARAMS,
  type ReactionMode,
  type ReactionMood,
} from "@/lib/reaction";
import { SceneBoundary, SceneLoading } from "./SceneBoundary";

const ReactionScene = dynamic(() => import("./three/ReactionScene"), {
  ssr: false,
  loading: () => <SceneLoading label="Feder wird gespannt …" />,
});

export default function ReactionLab() {
  const reduced = usePrefersReducedMotion();
  const [mode, setMode] = useState<ReactionMode>("sanft");
  const [mood, setMood] = useState<ReactionMood>(0);
  const [pulse, setPulse] = useState(0);
  const [hovered, setHovered] = useState(false);

  const params = REACTION_PARAMS[mode];

  function pulseBall() {
    setPulse((p) => p + 1);
    setMood((m) => ((m + 1) % 3) as ReactionMood);
  }

  function onEnter(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse") setHovered(true);
  }

  function onLeave(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse") setHovered(false);
  }

  function onDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") setHovered(true);
  }

  function onUp(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") setHovered(false);
  }

  return (
    <section id="reaktion" className="reaction" aria-labelledby="reaction-title">
      <div className="shell reaction__grid">
        <div className="reaction__copy">
          <p className="sectionLabel">Reaktionslabor</p>
          <h2 id="reaction-title">
            Drück drauf.
            <span>Es antwortet sofort.</span>
          </h2>
          <p className="reaction__lead">
            Der Ball ist eine Feder, kein abgespieltes Video. Er wartet nie, bis eine
            Animation zu Ende ist. Halt den Zeiger drauf oder tippe schnell
            hintereinander – er ändert mitten in der Bewegung die Richtung.
          </p>

          <div className="reaction__controls">
            <div className="segmented" role="group" aria-label="Federstärke">
              {REACTION_MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={mode === m}
                  onClick={() => setMode(m)}
                >
                  {REACTION_PARAMS[m].label}
                </button>
              ))}
            </div>
            <button type="button" className="btn btn--primary" onClick={pulseBall}>
              Ball anstupsen
            </button>
          </div>

        </div>

        <div
          className="reaction__stage"
          data-testid="reaction-stage"
          aria-hidden="true"
          onPointerEnter={onEnter}
          onPointerLeave={onLeave}
          onPointerDown={onDown}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onClick={pulseBall}
        >
          <SceneBoundary>
            <ReactionScene mode={mode} mood={mood} pulse={pulse} hovered={hovered} reduced={reduced} />
          </SceneBoundary>
          <span className="reaction__hint">Zeiger drauf oder tippen</span>
        </div>

        <div className="reaction__extra">
          <p className="reaction__readout">
            <span>Feder {params.k}</span>
            <span>Dämpfung {params.c}</span>
            <span>Farbe {MOODS[mood].label}</span>
          </p>

          <ul className="reaction__tips">
            <li>Maus: Zeiger auf den Ball halten, dann klicken.</li>
            <li>Handy: Ball direkt antippen.</li>
            <li>Fünfmal schnell klicken: Er dreht sich mitten im Flug weiter.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
