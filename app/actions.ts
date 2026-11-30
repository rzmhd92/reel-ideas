"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { BOARD_COOKIE, BOARD_COOKIE_OPTIONS, boardExists, createBoard, isValidBoardId } from "@/lib/boards";
import { db } from "@/lib/db";
import { isISODate, presetDates } from "@/lib/dates";
import { CAUGHT_EYE, MAKE_BY_PRESETS, TWIST_MAX, type MakeByPreset } from "@/lib/ideas-shared";
import { parseReelLink } from "@/lib/reel-link";

/** "Start a new board" button on Board not found. */
export async function startNewBoard() {
  const id = await createBoard();
  (await cookies()).set(BOARD_COOKIE, id, BOARD_COOKIE_OPTIONS);
  redirect(`/b/${id}`);
}

/** Remember a board opened by its link, so / reopens it next time. */
export async function rememberBoard(id: string) {
  if (await boardExists(id)) {
    (await cookies()).set(BOARD_COOKIE, id, BOARD_COOKIE_OPTIONS);
  }
}

/** Counts an opening of the Add a Reel screen (for the abandon rate). */
export async function recordAddOpened(boardId: string) {
  if (!isValidBoardId(boardId)) return;
  await db()`
    INSERT INTO events (board_id, type)
    SELECT id, 'add_opened' FROM boards WHERE id = ${boardId}`;
}

export type SaveIdeaState = {
  errors: Partial<Record<"reel_url" | "twist" | "make_by" | "post_on" | "form", string>>;
};

/** Validates and saves a new idea, then returns to the board. */
export async function saveIdea(_prev: SaveIdeaState, formData: FormData): Promise<SaveIdeaState> {
  const errors: SaveIdeaState["errors"] = {};
  const boardId = String(formData.get("board_id") ?? "");
  if (!isValidBoardId(boardId)) return { errors: { form: "Board not found." } };

  const link = parseReelLink(formData.get("reel_url"));
  if (!link.ok) errors.reel_url = link.error;

  const allowed = new Set<string>(CAUGHT_EYE.map((c) => c.key));
  const picked = new Set(formData.getAll("caught_eye").map(String));
  const caughtEye = CAUGHT_EYE.map((c) => c.key).filter((k) => picked.has(k) && allowed.has(k));

  const twist = String(formData.get("twist") ?? "").replace(/\s+/g, " ").trim();
  if (twist.length > TWIST_MAX) errors.twist = `Keep your twist to ${TWIST_MAX} characters.`;

  const dates = presetDates();
  const preset = String(formData.get("make_by_preset") ?? "") as MakeByPreset;
  let makeBy = "";
  if (!MAKE_BY_PRESETS.includes(preset)) {
    errors.make_by = "Choose when to make it.";
  } else if (preset === "this_week") {
    makeBy = dates.thisWeek;
  } else if (preset === "next_week") {
    makeBy = dates.nextWeek;
  } else {
    const value = formData.get("make_by");
    if (!isISODate(value)) errors.make_by = "Pick a make-by date.";
    else if (value < dates.today) errors.make_by = "Pick today or a later date.";
    else makeBy = value;
  }

  const postRaw = formData.get("post_on");
  let postOn: string | null = null;
  if (postRaw !== null && postRaw !== "") {
    if (!isISODate(postRaw)) errors.post_on = "Pick a valid post date.";
    else if (makeBy && postRaw < makeBy) errors.post_on = "Post date can't be before the make-by date.";
    else postOn = postRaw;
  }

  if (Object.keys(errors).length > 0 || !link.ok) return { errors };

  const rows = await db()`
    INSERT INTO ideas (board_id, reel_url, caught_eye, twist, make_by, make_by_preset, post_on)
    SELECT id, ${link.url}, ${caughtEye}, ${twist || null}, ${makeBy}, ${preset}, ${postOn}
    FROM boards WHERE id = ${boardId}
    RETURNING id`;
  if (rows.length === 0) return { errors: { form: "Board not found." } };

  redirect(`/b/${boardId}`);
}
