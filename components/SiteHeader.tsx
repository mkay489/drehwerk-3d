"use client";

import { useEffect, useRef, useState } from "react";
import { NAV_LINKS, SITE } from "@/lib/site";

function LogoMark() {
  return (
    <svg className="brand__mark" width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 2 29 11 16 30 3 11Z" fill="currentColor" />
      <path d="M16 2 21 11 16 30 11 11Z" fill="#ff5a1f" />
      <path d="M3 11h26" stroke="#f3efe6" strokeWidth="1.6" />
    </svg>
  );
}

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Escape schließt und gibt den Fokus an den Menü-Knopf zurück.
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (panelRef.current?.contains(target) || toggleRef.current?.contains(target)) return;
      setOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  // Beim Wechsel auf Desktop-Breite schließt das Mobile-Menü.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 980px)");
    const onChange = () => {
      if (mq.matches) setOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <header className="siteHeader">
      <div className="shell siteHeader__inner">
        <a className="brand" href="#start" aria-label="Drehwerk – zurück zum Anfang" onClick={() => setOpen(false)}>
          <LogoMark />
          <span className="brand__name">Drehwerk</span>
        </a>

        <nav className="siteNav" aria-label="Hauptnavigation">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>

        <a
          className="btn btn--primary btn--compact siteHeader__cta"
          href={SITE.repo}
          target="_blank"
          rel="noreferrer"
        >
          Code ansehen
          <span className="sr-only"> (öffnet GitHub in einem neuen Tab)</span>
        </a>

        <button
          ref={toggleRef}
          type="button"
          className="menuToggle"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span>{open ? "Schließen" : "Menü"}</span>
          <span className="menuToggle__icon" aria-hidden="true">
            <i />
            <i />
          </span>
        </button>
      </div>

      <div
        ref={panelRef}
        id="mobile-menu"
        className={`mobileMenu${open ? " is-open" : ""}`}
        inert={!open}
        aria-hidden={!open}
      >
        <nav className="shell mobileMenu__nav" aria-label="Mobile Navigation">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </a>
          ))}
          <a
            className="btn btn--primary mobileMenu__cta"
            href={SITE.repo}
            target="_blank"
            rel="noreferrer"
            onClick={() => setOpen(false)}
          >
            Code auf GitHub ansehen
            <span className="sr-only"> (öffnet in einem neuen Tab)</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
