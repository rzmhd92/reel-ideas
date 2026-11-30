// Constants shared by client and server.

export const CAUGHT_EYE = [
  { key: "transition", label: "Transition" },
  { key: "music", label: "Music" },
  { key: "hook", label: "Hook" },
  { key: "story", label: "Story" },
  { key: "camera", label: "Camera" },
] as const;

export type CaughtEye = (typeof CAUGHT_EYE)[number]["key"];

export const CAUGHT_EYE_LABEL: Record<string, string> = Object.fromEntries(
  CAUGHT_EYE.map((c) => [c.key, c.label]),
);

export const MAKE_BY_PRESETS = ["this_week", "next_week", "picked"] as const;
export type MakeByPreset = (typeof MAKE_BY_PRESETS)[number];

export const TWIST_MAX = 280;
