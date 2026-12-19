"use client";

import { Component, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { failed: boolean };

/**
 * If WebGL is missing or a scene throws, the page keeps working and shows a
 * readable note instead of a blank box.
 */
export class SceneBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn("3D-Szene konnte nicht starten.", error);
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="sceneFallback" role="status">
          <strong>3D startet hier nicht.</strong>
          <span>
            Dein Browser oder deine Grafikeinstellungen erlauben kein WebGL. Die
            Texte und Buttons funktionieren trotzdem.
          </span>
        </div>
      );
    }
    return this.props.children;
  }
}

export function SceneLoading({ label }: { label: string }) {
  return (
    <div className="sceneLoading" role="status" aria-live="polite">
      <span className="sceneLoading__dot" aria-hidden="true" />
      {label}
    </div>
  );
}
