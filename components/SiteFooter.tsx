import { SITE } from "@/lib/site";

export default function SiteFooter() {
  return (
    <footer id="kontakt" className="contact" aria-labelledby="contact-title">
      <div className="contact__sun" aria-hidden="true" />
      <div className="shell contact__inner">
        <p className="sectionLabel sectionLabel--light">Kontakt</p>
        <h2 id="contact-title">Willst du auch so eine Seite bauen?</h2>
        <p className="contact__lead">
          Der ganze Code liegt offen auf GitHub. Schau rein, ändere die Farben oder
          baue ein fünftes Modell. Wenn etwas klemmt oder du eine Idee hast, öffne
          ein Issue – Code und Issues liegen im selben Repo.
        </p>

        <div className="contact__actions">
          <a className="btn btn--sun" href={SITE.repo} target="_blank" rel="noreferrer">
            Code auf GitHub ansehen
            <span className="sr-only"> (öffnet in einem neuen Tab)</span>
          </a>
          <a className="btn btn--ghost-light" href={SITE.issues} target="_blank" rel="noreferrer">
            Issue öffnen
            <span className="sr-only"> (öffnet in einem neuen Tab)</span>
          </a>
        </div>

        <div className="contact__bottom">
          <p className="contact__signature">
            Drehwerk · gebaut für Marlon · 2026
          </p>
          <p>
            Modelle und Grafiken: 100 % Code, keine externen Assets.
          </p>
          <p>
            Lizenzen: Three.js (MIT), React Three Fiber (MIT), Drei (MIT), Next.js
            (MIT), Space Grotesk und Manrope (SIL OFL 1.1).
          </p>
          <a className="contact__top" href="#start">
            Nach oben
          </a>
        </div>
      </div>
    </footer>
  );
}
