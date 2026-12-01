"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { RedirectType, redirect } from "next/navigation";
import { BOARD_COOKIE, BOARD_COOKIE_OPTIONS, boardExists, createBoard, isValidBoardId } from "@/lib/boards";
import { db } from "@/lib/db";
import { isISODate, presetDates } from "@/lib/dates";
import { getIdea, isUuid } from "@/lib/ideas";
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

type IdeaValues = {
  reelUrl: string;
  caughtEye: string[];
  twist: string | null;
  makeBy: string;
  preset: MakeByPreset;
  postOn: string | null;
};

/**
 * The checks shared by Add and Edit. When editing, `current` lets an existing past make-by date
 * stay as it is, and keeps the original preset if the date didn't change.
 */
function parseIdeaForm(
  formData: FormData,
  current?: { make_by: string; make_by_preset: string },
): { errors: SaveIdeaState["errors"] } | { values: IdeaValues } {
  const errors: SaveIdeaState["errors"] = {};

  const link = parseReelLink(formData.get("reel_url"));
  if (!link.ok) errors.reel_url = link.error;

  const picked = new Set(formData.getAll("caught_eye").map(String));
  const caughtEye = CAUGHT_EYE.map((c) => c.key).filter((k) => picked.has(k));

  const twist = String(formData.get("twist") ?? "").replace(/\s+/g, " ").trim();
  if (twist.length > TWIST_MAX) errors.twist = `Keep your twist to ${TWIST_MAX} characters.`;

  const dates = presetDates();
  let preset = String(formData.get("make_by_preset") ?? "") as MakeByPreset;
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
    else if (value < dates.today && value !== current?.make_by) errors.make_by = "Pick today or a later date.";
    else makeBy = value;
  }
  if (current && makeBy === current.make_by && MAKE_BY_PRESETS.includes(current.make_by_preset as MakeByPreset)) {
    preset = current.make_by_preset as MakeByPreset;
  }

  const postRaw = formData.get("post_on");
  let postOn: string | null = null;
  if (postRaw !== null && postRaw !== "") {
    if (!isISODate(postRaw)) errors.post_on = "Pick a valid post date.";
    else if (makeBy && postRaw < makeBy) errors.post_on = "Post date can't be before the make-by date.";
    else postOn = postRaw;
  }

  if (Object.keys(errors).length > 0 || !link.ok) return { errors };
  return { values: { reelUrl: link.url, caughtEye, twist: twist || null, makeBy, preset, postOn } };
}

/** Validates and saves a new idea, then returns to the board. */
export async function saveIdea(_prev: SaveIdeaState, formData: FormData): Promise<SaveIdeaState> {
  const boardId = String(formData.get("board_id") ?? "");
  if (!isValidBoardId(boardId)) return { errors: { form: "Board not found." } };

  const parsed = parseIdeaForm(formData);
  if ("errors" in parsed) return parsed;
  const v = parsed.values;

  const rows = await db()`
    INSERT INTO ideas (board_id, reel_url, caught_eye, twist, make_by, make_by_preset, post_on)
    SELECT id, ${v.reelUrl}, ${v.caughtEye}, ${v.twist}, ${v.makeBy}, ${v.preset}, ${v.postOn}
    FROM boards WHERE id = ${boardId}
    RETURNING id`;
  if (rows.length === 0) return { errors: { form: "Board not found." } };

  // Straight to the new idea so the calendar step is the next thing they see. replace: Back goes
  // to the board, not to the filled-in Add form. revalidatePath drops the phone's cached copy of
  // the board so Back shows the new idea.
  revalidatePath(`/b/${boardId}`);
  redirect(`/b/${boardId}/i/${rows[0].id}?saved=1`, RedirectType.replace);
}

/** Validates and saves changes to an idea (created_at kept, updated_at set), then returns to it. */
export async function updateIdea(_prev: SaveIdeaState, formData: FormData): Promise<SaveIdeaState> {
  const boardId = String(formData.get("board_id") ?? "");
  const ideaId = String(formData.get("idea_id") ?? "");
  const current = isValidBoardId(boardId) ? await getIdea(boardId, ideaId) : null;
  if (!current) return { errors: { form: "Idea not found." } };

  const parsed = parseIdeaForm(formData, current);
  if ("errors" in parsed) return parsed;
  const v = parsed.values;

  const rows = await db()`
    UPDATE ideas
    SET reel_url = ${v.reelUrl}, caught_eye = ${v.caughtEye}, twist = ${v.twist}, make_by = ${v.makeBy},
        make_by_preset = ${v.preset}, post_on = ${v.postOn}, updated_at = now()
    WHERE board_id = ${boardId} AND id = ${current.id}
    RETURNING id`;
  if (rows.length === 0) return { errors: { form: "Idea not found." } };

  redirect(`/b/${boardId}/i/${current.id}`, RedirectType.replace);
}

/** Mark as made (made=1) or not made (made=0). Safe to repeat. */
export async function setMade(formData: FormData) {
  const boardId = String(formData.get("board_id") ?? "");
  const ideaId = String(formData.get("idea_id") ?? "");
  const made = formData.get("made") === "1";
  if (!isValidBoardId(boardId) || !isUuid(ideaId)) return;

  await db()`
    UPDATE ideas
    SET made_at = CASE WHEN ${made}::boolean THEN COALESCE(made_at, now()) ELSE NULL END, updated_at = now()
    WHERE board_id = ${boardId} AND id = ${ideaId}`;
  revalidatePath(`/b/${boardId}/i/${ideaId}`);
}

/** Deletes an idea, then returns to the board. */
export async function deleteIdea(formData: FormData) {
  const boardId = String(formData.get("board_id") ?? "");
  const ideaId = String(formData.get("idea_id") ?? "");
  if (isValidBoardId(boardId) && isUuid(ideaId)) {
    await db()`DELETE FROM ideas WHERE board_id = ${boardId} AND id = ${ideaId}`;
  }
  redirect(`/b/${boardId}`, RedirectType.replace);
}
