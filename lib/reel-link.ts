// Instagram Reel link checks, shared by the Add form (instant feedback) and the server (source of truth).

export type ReelLinkResult = { ok: true; url: string } | { ok: false; error: string };

export const REEL_LINK_ERRORS = {
  empty: "Paste a Reel link.",
  invalid: "That isn't an Instagram Reel link. It should look like instagram.com/reel/…",
};

const HOSTS = new Set(["instagram.com", "www.instagram.com", "m.instagram.com"]);
// /reel/<code>, /p/<code>; also tolerates /reels/<code> and a leading /<username>/
const PATH = /^\/(?:[A-Za-z0-9._]+\/)?(reels?|p)\/([A-Za-z0-9_-]+)\/?$/;

/** Validates a Reel link and returns a clean URL without tracking params (igsh, utm_…, etc.). */
export function parseReelLink(input: unknown): ReelLinkResult {
  const raw = typeof input === "string" ? input.trim() : "";
  if (!raw) return { ok: false, error: REEL_LINK_ERRORS.empty };

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return { ok: false, error: REEL_LINK_ERRORS.invalid };
  }

  const match = HOSTS.has(url.hostname.toLowerCase()) ? PATH.exec(url.pathname) : null;
  if (!match) return { ok: false, error: REEL_LINK_ERRORS.invalid };

  const kind = match[1] === "p" ? "p" : "reel";
  return { ok: true, url: `https://www.instagram.com/${kind}/${match[2]}/` };
}

/** Short form for cards: "instagram.com/reel/ABC123". */
export function shortReelLink(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}
