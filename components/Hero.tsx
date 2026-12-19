"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { capturePointer, createDragState, releasePointer } from "@/lib/drag";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { SceneBoundary, SceneLoading } from "./SceneBoundary";
import type { HeroPreset } from "./three/HeroScene";

const HeroScene = dynamic(() => import("./three/HeroScene"), {
  ssr: false,
  loading: () => <SceneLoading label="Kristall wird gebaut …" />,
});

const ORDER: HeroPreset[] = ["schraeg", "vorn", "seite"];
const LABELS: Record<HeroPreset, string> = {
  schraeg: "Schräg",
  vorn: "Vorn",
  seite: "Seite",
};

function DragIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M10 2.5v15M2.5 10h15M10 2.5 7.5 5M10 2.5 12.5 5M10 17.5 7.5 15M10 17.5l2.5-2.5M2.5 10 5 7.5M2.5 10 5 12.5M17.5 10 15 7.5M17.5 10 15 12.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M16.2 8.2A6.6 6.6 0 1 0 16 12.6M16.2 8.2V3.8m0 4.4h-4.3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Hero() {
  const reduced = usePrefersReducedMotion();
  const dragRef = useRef(createDragState());
  const canvasRef = useRef<HTMLDivElement>(null);

  const [presetIndex, setPresetIndex] = useState(0);
  const [presetNonce, setPresetNonce] = useState(0);
  const [auto, setAuto] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const preset = ORDER[presetIndex];

  useEffect(() => {
    if (reduced) setAuto(false);
  }, [reduced]);

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const d = dragRef.current;
    // Nur ein Zeiger steuert. Ein zweiter Finger wird ignoriert.
    if (d.active) return;

    d.active = true;
    d.pointerId = e.pointerId;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.lastT = performance.now();
    d.moved = false;
    d.dist = 0;
    d.pendingX = 0;
    d.pendingY = 0;
    capturePointer(e.currentTarget, e.pointerId);
    setDragging(true);
    setHasInteracted(true);
  }

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.lastX;
    const dy = e.clientY - d.lastY;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.pendingX += dx;
    d.pendingY += dy;
    d.dist += Math.hypot(dx, dy);
    if (d.dist > 4) d.moved = true;
  }

  function endPointer(e: ReactPointerEvent<HTMLDivElement>, cancelled = false) {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    d.active = false;
    d.pointerId = -1;
    releasePointer(e.currentTarget, e.pointerId);
    setDragging(false);
    // Ein Tipp ohne Weg ist ein Anstoßen, kein Ziehen.
    if (!cancelled && !d.moved) d.tap = true;
  }

  function onKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    const d = dragRef.current;
    const step = 64;
    if (e.key === "ArrowLeft") {
      d.pendingX -= step;
      d.lastT = performance.now();
      setHasInteracted(true);
    } else if (e.key === "ArrowRight") {
      d.pendingX += step;
      d.lastT = performance.now();
      setHasInteracted(true);
    } else if (e.key === "ArrowUp") {
      d.pendingY -= step * 0.7;
      d.lastT = performance.now();
      setHasInteracted(true);
    } else if (e.key === "ArrowDown") {
      d.pendingY += step * 0.7;
      d.lastT = performance.now();
      setHasInteracted(true);
    } else if (e.key === " " || e.key === "Enter") {
      if (!reduced) setAuto((value) => !value);
    } else {
      return;
    }
    e.preventDefault();
  }

  function cyclePreset() {
    const next = (presetIndex + 1) % ORDER.length;
    setPresetIndex(next);
    setPresetNonce((n) => n + 1);
    // Eine gewählte Ansicht bleibt stehen, bis die Auto-Drehung wieder an ist.
    setAuto(false);
  }

  function focusCrystal() {
    const node = canvasRef.current;
    if (!node) return;
    node.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    node.focus({ preventScroll: true });
    setHasInteracted(false);
  }

  return (
    <section id="start" className="hero" aria-labelledby="hero-title">
      <div className="shell hero__grid">
        <div className="hero__copy">
          <p className="tag">
            <span className="tag__dot" aria-hidden="true" />
            3D-Spielplatz im Browser
          </p>
          <h1 id="hero-title">
            <span className="hero__line">Dreh das</span>
            <span className="hero__line hero__line--accent">Ding.</span>
          </h1>
          <p className="hero__lead">
            Der Kristall rechts ist kein Bild und kein Video. Er besteht aus echten
            Flächen, die dein Browser in jedem Moment neu berechnet. Zieh ihn, wirf
            ihn an oder klick dich durch die Ansichten.
          </p>
          <div className="hero__actions">
            <button type="button" className="btn btn--primary" onClick={focusCrystal}>
              Kristall anfassen
            </button>
            <a className="btn btn--outline" href="#entstehung">
              So entsteht die Seite
            </a>
          </div>
        </div>

        <div className="hero__stage">
          <div className="hero__sun" aria-hidden="true" />
          <div
            ref={canvasRef}
            className={`hero__canvasWrap${dragging ? " is-dragging" : ""}`}
            data-testid="hero-canvas"
            role="application"
            tabIndex={0}
            aria-label="3D-Kristall. Mit Maus oder Finger ziehen. Mit den Pfeiltasten drehen. Leertaste schaltet die Auto-Drehung."
            aria-describedby="hero-drag-hint"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={(e) => endPointer(e)}
            onPointerCancel={(e) => endPointer(e, true)}
            onKeyDown={onKeyDown}
          >
            <span className="hero__spec" aria-hidden="true">
              6 Flächen · 0 Texturen
            </span>
            <SceneBoundary>
              <HeroScene
                dragRef={dragRef}
                preset={preset}
                presetNonce={presetNonce}
                auto={auto}
                reduced={reduced}
              />
            </SceneBoundary>
            <span
              id="hero-drag-hint"
              className={`dragHint${hasInteracted ? " is-hidden" : ""}`}
              aria-hidden={hasInteracted}
            >
              <DragIcon />
              <span className="dragHint__desktop">Mit Maus ziehen</span>
              <span className="dragHint__touch">Mit Finger wischen</span>
            </span>
          </div>

          <div className="hero__controls">
            <button
              type="button"
              className="controlBtn"
              onClick={cyclePreset}
              aria-label={`Ansicht wechseln. Aktuell: ${LABELS[preset]}.`}
            >
              <RefreshIcon />
              <span>Ansicht wechseln</span>
              <span className="controlBtn__value">{LABELS[preset]}</span>
            </button>
            <button
              type="button"
              className="controlBtn"
              aria-pressed={auto}
              onClick={() => setAuto((value) => !value)}
              disabled={reduced}
              title={reduced ? "Dein System möchte weniger Bewegung." : undefined}
            >
              <span className="controlBtn__dot" aria-hidden="true" />
              Auto-Drehung: {auto ? "An" : "Aus"}
            </button>
          </div>
        </div>

        <dl className="hero__facts" aria-label="Eckdaten der Seite">
          <div>
            <dt>4</dt>
            <dd>Modelle aus Code</dd>
          </div>
          <div>
            <dt>0</dt>
            <dd>Texturen oder Bilddateien</dd>
          </div>
          <div>
            <dt>1</dt>
            <dd>Browser-Tab genügt</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
