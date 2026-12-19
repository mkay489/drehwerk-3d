"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { capturePointer, clamp, releasePointer } from "@/lib/drag";
import { usePrefersReducedMotion } from "@/lib/hooks";

/* ------------------------------------------------------------------ */
/* 1. Ziehen mit Schwung                                               */
/* ------------------------------------------------------------------ */

function PuckDemo() {
  const reduced = usePrefersReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const puckRef = useRef<HTMLButtonElement>(null);
  const pos = useRef({ x: 0, y: 0, vx: 0, vy: 0, ready: false });
  const drag = useRef({
    active: false,
    pointerId: -1,
    offX: 0,
    offY: 0,
    lastX: 0,
    lastY: 0,
    lastT: 0,
    moved: false,
    dist: 0,
  });
  const raf = useRef(0);
  const [throws, setThrows] = useState(0);

  const bounds = useCallback(() => {
    const track = trackRef.current;
    const puck = puckRef.current;
    if (!track || !puck) return { maxX: 0, maxY: 0 };
    return {
      maxX: Math.max(0, track.clientWidth - puck.offsetWidth),
      maxY: Math.max(0, track.clientHeight - puck.offsetHeight),
    };
  }, []);

  const paint = useCallback(() => {
    const puck = puckRef.current;
    if (!puck) return;
    puck.style.transform = `translate3d(${pos.current.x.toFixed(2)}px, ${pos.current.y.toFixed(2)}px, 0)`;
  }, []);

  const stopLoop = useCallback(() => {
    if (raf.current) {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    }
  }, []);

  const startLoop = useCallback(() => {
    if (raf.current) return;
    let last = performance.now();

    const tick = (now: number) => {
      const d = drag.current;
      const p = pos.current;
      const dt = Math.min(0.032, Math.max(0, now - last) / 1000);
      last = now;

      if (!d.active) {
        const { maxX, maxY } = bounds();
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        // An den Rändern federt der Puck mit weniger Energie zurück.
        if (p.x <= 0) {
          p.x = 0;
          p.vx = Math.abs(p.vx) * 0.72;
        } else if (p.x >= maxX) {
          p.x = maxX;
          p.vx = -Math.abs(p.vx) * 0.72;
        }
        if (p.y <= 0) {
          p.y = 0;
          p.vy = Math.abs(p.vy) * 0.72;
        } else if (p.y >= maxY) {
          p.y = maxY;
          p.vy = -Math.abs(p.vy) * 0.72;
        }

        // Reibung: Der Schwung klingt langsam ab.
        const friction = Math.exp(-3.1 * dt);
        p.vx *= friction;
        p.vy *= friction;
        if (Math.hypot(p.vx, p.vy) < 6) {
          p.vx = 0;
          p.vy = 0;
        }
        paint();
      }

      if (drag.current.active || Math.hypot(p.vx, p.vy) >= 6) {
        raf.current = requestAnimationFrame(tick);
      } else {
        raf.current = 0;
      }
    };

    raf.current = requestAnimationFrame(tick);
  }, [bounds, paint]);

  useEffect(() => {
    const place = (recenter: boolean) => {
      const { maxX, maxY } = bounds();
      const p = pos.current;
      if (!p.ready || recenter) {
        p.x = Math.round(maxX * 0.5);
        p.y = Math.round(maxY * 0.56);
        p.vx = 0;
        p.vy = 0;
        p.ready = true;
      }
      p.x = clamp(p.x, 0, maxX);
      p.y = clamp(p.y, 0, maxY);
      paint();
    };

    place(true);
    const onResize = () => place(false);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      stopLoop();
    };
  }, [bounds, paint, stopLoop]);

  function onPointerDown(e: ReactPointerEvent<HTMLButtonElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const d = drag.current;
    if (d.active) return; // nur ein Zeiger

    const puck = puckRef.current;
    if (!puck) return;
    stopLoop();

    const rect = puck.getBoundingClientRect();
    d.active = true;
    d.pointerId = e.pointerId;
    d.offX = e.clientX - rect.left;
    d.offY = e.clientY - rect.top;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.lastT = performance.now();
    d.moved = false;
    d.dist = 0;
    pos.current.vx = 0;
    pos.current.vy = 0;
    capturePointer(e.currentTarget, e.pointerId);
  }

  function onPointerMove(e: ReactPointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    const track = trackRef.current;
    if (!d.active || d.pointerId !== e.pointerId || !track) return;

    const { maxX, maxY } = bounds();
    const trackRect = track.getBoundingClientRect();
    const nx = clamp(e.clientX - d.offX - trackRect.left, 0, maxX);
    const ny = clamp(e.clientY - d.offY - trackRect.top, 0, maxY);

    const now = performance.now();
    const seconds = Math.max(4, now - d.lastT) / 1000;
    const dx = nx - pos.current.x;
    const dy = ny - pos.current.y;

    // Geschwindigkeit leicht glätten, damit ein einzelner Ausreißer nicht durchschlägt.
    pos.current.vx = pos.current.vx * 0.5 + (dx / seconds) * 0.5;
    pos.current.vy = pos.current.vy * 0.5 + (dy / seconds) * 0.5;
    pos.current.x = nx;
    pos.current.y = ny;

    d.lastT = now;
    d.dist += Math.hypot(dx, dy);
    if (d.dist > 4) d.moved = true;
    paint();
  }

  function endPointer(e: ReactPointerEvent<HTMLButtonElement>, cancelled = false) {
    const d = drag.current;
    if (!d.active || d.pointerId !== e.pointerId) return;

    d.active = false;
    d.pointerId = -1;
    releasePointer(e.currentTarget, e.pointerId);

    if (cancelled || reduced) {
      pos.current.vx = 0;
      pos.current.vy = 0;
      return;
    }

    // Wer den Puck festhält und dann loslässt, wirft nicht.
    if (performance.now() - d.lastT > 110) {
      pos.current.vx = 0;
      pos.current.vy = 0;
    }

    // Kurzer Tipper ohne Weg: kleiner Schubs nach rechts oben.
    if (!d.moved) {
      pos.current.vx = 430;
      pos.current.vy = -150;
    }

    setThrows((t) => t + 1);
    startLoop();
  }

  function onPuckKeyDown(e: ReactKeyboardEvent<HTMLButtonElement>) {
    const dirs: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    const dir = dirs[e.key];
    if (!dir) return;
    e.preventDefault();
    const p = pos.current;

    if (reduced) {
      const { maxX, maxY } = bounds();
      p.x = clamp(p.x + dir[0] * 28, 0, maxX);
      p.y = clamp(p.y + dir[1] * 28, 0, maxY);
      paint();
      return;
    }

    p.vx += dir[0] * 420;
    p.vy += dir[1] * 320;
    setThrows((t) => t + 1);
    startLoop();
  }

  function reset() {
    stopLoop();
    const { maxX, maxY } = bounds();
    const p = pos.current;
    p.x = Math.round(maxX * 0.5);
    p.y = Math.round(maxY * 0.56);
    p.vx = 0;
    p.vy = 0;
    paint();
    setThrows(0);
  }

  return (
    <div className="puckDemo">
      <div ref={trackRef} className="puckTrack" data-testid="puck-track">
        <span className="puckTrack__hint" aria-hidden="true">
          Zieh mich · ich nehme meinen Schwung mit
        </span>
        <button
          ref={puckRef}
          type="button"
          className="puck"
          data-testid="puck"
          aria-label="Puck. Mit Maus oder Finger ziehen. Mit den Pfeiltasten schieben."
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={(e) => endPointer(e)}
          onPointerCancel={(e) => endPointer(e, true)}
          onKeyDown={onPuckKeyDown}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 2c.7 6.2 3.8 9.3 10 10-6.2.7-9.3 3.8-10 10-.7-6.2-3.8-9.3-10-10 6.2-.7 9.3-3.8 10-10Z"
              fill="currentColor"
            />
          </svg>
        </button>
      </div>
      <div className="puckDemo__foot">
        <p aria-live="polite">
          <strong>{throws}</strong> {throws === 1 ? "Wurf" : "Würfe"}
        </p>
        <button type="button" className="textBtn" onClick={reset}>
          Puck zurücksetzen
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Feder, die unterbrechbar ist                                     */
/* ------------------------------------------------------------------ */

function SpringToggleDemo() {
  const reduced = usePrefersReducedMotion();
  const [on, setOn] = useState(false);
  const knobRef = useRef<HTMLSpanElement>(null);
  const x = useRef(0);
  const v = useRef(0);
  const targetRef = useRef(0);
  const raf = useRef(0);

  const paint = useCallback(() => {
    const knob = knobRef.current;
    if (!knob) return;
    const stretch = clamp(v.current * 0.035, -0.12, 0.16);
    knob.style.transform = `translate3d(${(x.current * 100).toFixed(2)}%, 0, 0) scaleX(${(1 + stretch).toFixed(3)})`;
  }, []);

  useEffect(() => {
    targetRef.current = on ? 1 : 0;
    if (raf.current) {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    }

    if (reduced) {
      x.current = targetRef.current;
      v.current = 0;
      paint();
      return;
    }

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.032, Math.max(0, now - last) / 1000);
      last = now;

      // Zwei kleine Schritte pro Frame halten die Feder auch bei niedrigen FPS stabil.
      const h = dt / 2;
      for (let i = 0; i < 2; i++) {
        const a = 240 * (targetRef.current - x.current) - 18 * v.current;
        v.current += a * h;
        x.current += v.current * h;
      }

      if (Math.abs(targetRef.current - x.current) < 0.001 && Math.abs(v.current) < 0.001) {
        x.current = targetRef.current;
        v.current = 0;
        paint();
        raf.current = 0;
        return;
      }

      paint();
      raf.current = requestAnimationFrame(tick);
    };

    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) {
        cancelAnimationFrame(raf.current);
        raf.current = 0;
      }
    };
  }, [on, reduced, paint]);

  return (
    <div className="toggleDemo">
      <div className="toggleScale" aria-hidden="true">
        <span>Aus</span>
        <span>An</span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label="Licht"
        className="springToggle"
        data-testid="spring-toggle"
        onClick={() => setOn((value) => !value)}
      >
        <span className="springToggle__fill" aria-hidden="true" />
        <span ref={knobRef} className="springToggle__knob" data-testid="spring-knob" aria-hidden="true">
          <span>{on ? "An" : "Aus"}</span>
        </span>
      </button>
      <p className="toggleStatus">
        Licht ist <strong>{on ? "an" : "aus"}</strong>.
      </p>
      <p className="toggleHint">
        Klick schnell hin und her. Die Feder dreht mitten in der Bewegung um und
        nimmt ihren Schwung mit.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Hover und Press                                                  */
/* ------------------------------------------------------------------ */

function HoverDemo() {
  const [presses, setPresses] = useState(0);

  return (
    <div className="hoverDemo">
      <button
        type="button"
        className="hoverCard"
        data-testid="hover-card"
        onClick={() => setPresses((p) => p + 1)}
      >
        <span className="hoverCard__icon" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path
              d="M5.5 3.2 19 10.6l-6.1 1.5-2.5 6L5.5 3.2Z"
              fill="currentColor"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span className="hoverCard__copy">
          <span className="hoverCard__title">Fahr drüber. Oder tipp drauf.</span>
          <span className="hoverCard__text">
            Die Karte hebt sich, wird blau und legt eine kleine Drehung drauf. Beim
            Drücken geht sie kurz tiefer.
          </span>
        </span>
        <span className="hoverCard__count" aria-live="polite">
          {presses === 0 ? "Noch nicht geklickt" : `${presses}× geklickt`}
        </span>
      </button>
      <p className="toggleHint">
        Auf dem Handy gibt es kein Hover. Dort löst Tippen die Druck-Bewegung aus;
        Heben und Drehen bleiben Maus, Stift und Tastatur vorbehalten.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Abschnitt                                                           */
/* ------------------------------------------------------------------ */

export default function InteractionLab() {
  return (
    <section id="interaktion" className="interaction" aria-labelledby="interaction-title">
      <div className="shell">
        <div className="interaction__head">
          <p className="sectionLabel">Interaktion</p>
          <h2 id="interaction-title">Drei Gesten, dreimal ausprobiert.</h2>
          <p>
            Hier kannst du die Regeln aus dem Bau direkt testen. Jede Demo läuft nur
            in deinem Browser und lässt sich mitten in der Bewegung unterbrechen.
          </p>
        </div>

        <div className="lab">
          <article className="labRow">
            <div className="labRow__copy">
              <p className="labTag">Ziehen</p>
              <h3>Der Puck behält seinen Schwung.</h3>
              <p>
                Der Puck folgt deinem Finger oder der Maus. Lässt du los, behält er
                seinen Schwung und bremst langsam ab. An den Rändern federt er ab.
                Zieh ihn mitten in der Bewegung neu an – er folgt sofort.
              </p>
            </div>
            <div className="labRow__demo">
              <PuckDemo />
            </div>
          </article>

          <article className="labRow">
            <div className="labRow__copy">
              <p className="labTag">Feder</p>
              <h3>Der Schalter kennt keine feste Dauer.</h3>
              <p>
                Klick schnell hin und her: Die Feder dreht mitten in der Bewegung um
                und startet nicht von vorn. Genau so verhalten sich auch der Ball im
                Reaktionslabor und das Karussell.
              </p>
            </div>
            <div className="labRow__demo">
              <SpringToggleDemo />
            </div>
          </article>

          <article className="labRow">
            <div className="labRow__copy">
              <p className="labTag">Hover</p>
              <h3>Erst zeigen, dann klicken.</h3>
              <p>
                Auf dem Desktop hebt sich die Karte schon beim Draufzeigen. Mit Tab
                kommst du zum selben Zustand. Auf dem Handy gibt es kein Hover – dort
                zählt der Druck beim Tippen.
              </p>
            </div>
            <div className="labRow__demo">
              <HoverDemo />
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
