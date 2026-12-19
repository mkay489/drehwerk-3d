export type ReactionMode = "sanft" | "wild";
export type ReactionMood = 0 | 1 | 2;

export const REACTION_PARAMS: Record<ReactionMode, { k: number; c: number; label: string }> = {
  sanft: { k: 140, c: 16, label: "Sanft" },
  wild: { k: 320, c: 8, label: "Wild" },
};

export const REACTION_MODES: ReactionMode[] = ["sanft", "wild"];

export const MOODS = [
  { label: "Orange", color: "#ff5a1f", emissive: "#ff3c00" },
  { label: "Kobalt", color: "#3557ff", emissive: "#1733ff" },
  { label: "Limette", color: "#b9e937", emissive: "#86cf16" },
] as const;
