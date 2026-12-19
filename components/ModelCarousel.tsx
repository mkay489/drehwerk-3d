"use client";

import dynamic from "next/dynamic";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { capturePointer, createDragState, releasePointer } from "@/lib/drag";
import { useInView, usePrefersReducedMotion } from "@/lib/hooks";
import { MODELS } from "@/lib/site";
import { SceneBoundary, SceneLoading } from "./SceneBoundary";

const CarouselScene = dynamic(() => import("./three/CarouselScene"), {
  ssr: false,
  loading: () => <SceneLoading label="Karussell wird aufgebaut …" />,
});

const COUNT = MODELS.length;

function DragIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M3 10h14M3 10l3-3M3 10l3 3M17 10l-3-3M17 10l-3 3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d={dir === "left" ? "M12.5 4.5 7 10l5.5 5.5" : "M7.5 4.5 13 10l-5.5 5.5"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function wrap(n: number) {
  return ((n % COUNT) + COUNT) % COUNT;
}

export default function ModelCarousel() {
  const reduced = usePrefersReducedMotion();
  const dragRef = useRef(createDragState());
  const { ref: viewRef, inView } = useInView<HTMLDivElement>("260px");

  const [activeIndex, setActiveIndex] = useState(0);
  const [selectionNonce, setSelectionNonce] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const onActiveChange = useCallback((index: number) => {
    setActiveIndex(wrap(index));
  }, []);

  useEffect(() => {
    // Nur für den Fall, dass der Abschnitt nie in Sichtweite kommt.
    return () => {
      dragRef.current.active = false;
    };
  }, []);

  function goTo(index: number) {
    setActiveIndex(wrap(index));
    setSelectionNonce((n) => n + 1);
  }

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const d = dragRef.current;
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
    if (d.dist > 5) d.moved = true;
  }

  function endPointer(e: ReactPointerEvent<HTMLDivElement>, cancelled = false) {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    d.active = false;
    d.pointerId = -1;
    releasePointer(e.currentTarget, e.pointerId);
    // Nach einem Abbruch (z. B. vertikales Scrollen) bleibt das Karussell stehen
    // und rastet beim nächsten Modell ein, statt weiterzuschwingen.
    d.cancelled = cancelled;
    if (cancelled) d.pendingX = 0;
    setDragging(false);
  }

  function onKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(activeIndex - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(activeIndex + 1);
    }
  }

  return (
    <section id="karussell" className="carousel" aria-labelledby="carousel-title">
      <div className="shell carousel__grid">
        <div className="carousel__intro">
          <p className="sectionLabel sectionLabel--light">Modell-Karussell</p>
          <h2 id="carousel-title">
            Vier Modelle.
            <span>Ein Wurf.</span>
          </h2>
          <p className="carousel__lead">
            Zieh das Karussell nach links oder rechts. Lässt du los, dreht es mit
            Schwung weiter und rastet beim nächsten Modell ein. Jedes Teil ist aus
            einfachen Körpern gebaut.
          </p>
        </div>

        <div
          ref={viewRef}
          className={`carousel__stage${dragging ? " is-dragging" : ""}`}
          data-testid="carousel-stage"
          role="group"
          tabIndex={0}
          aria-roledescription="3D-Karussell"
          aria-label="3D-Karussell mit vier Modellen: Kristall, Torii, Flipper und Ufo. Nach links oder rechts ziehen. Mit den Pfeiltasten wechselst du das Modell."
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={(e) => endPointer(e)}
          onPointerCancel={(e) => endPointer(e, true)}
          onKeyDown={onKeyDown}
        >
          <SceneBoundary>
            <CarouselScene
              dragRef={dragRef}
              selectedIndex={activeIndex}
              selectionNonce={selectionNonce}
              onActiveChange={onActiveChange}
              active={inView}
              reduced={reduced}
            />
          </SceneBoundary>
          <span
            className={`dragHint dragHint--light${hasInteracted ? " is-hidden" : ""}`}
            aria-hidden="true"
          >
            <DragIcon />
            <span className="dragHint__desktop">Mit Maus ziehen</span>
            <span className="dragHint__touch">Mit Finger wischen</span>
          </span>
        </div>

        <div className="carousel__details">
          <div className="carousel__info" aria-live="polite">
            {MODELS.map((m, i) => (
              <div
                key={m.id}
                className={`modelInfo${i === activeIndex ? " is-active" : ""}`}
                aria-hidden={i !== activeIndex}
              >
                <p className="modelInfo__tag">{m.tag}</p>
                <h3>{m.name}</h3>
                <p>{m.description}</p>
              </div>
            ))}
          </div>

          <div className="carousel__tabs" role="group" aria-label="Modell wählen">
            {MODELS.map((m, i) => (
              <button
                key={m.id}
                type="button"
                className="modelTab"
                aria-pressed={i === activeIndex}
                onClick={() => goTo(i)}
              >
                {m.name}
              </button>
            ))}
          </div>

          <div className="carousel__nav">
            <button
              type="button"
              className="btn btn--ghost-light btn--compact"
              onClick={() => goTo(activeIndex - 1)}
            >
              <Chevron dir="left" />
              Zurück
            </button>
            <p className="carousel__count" aria-live="polite">
              <span className="sr-only">Modell </span>
              {activeIndex + 1} / {COUNT}
            </p>
            <button
              type="button"
              className="btn btn--ghost-light btn--compact"
              onClick={() => goTo(activeIndex + 1)}
            >
              Weiter
              <Chevron dir="right" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
