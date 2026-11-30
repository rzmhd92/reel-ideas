"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { recordAddOpened, saveIdea, updateIdea, type SaveIdeaState } from "@/app/actions";
import { formatDate, type PresetDates } from "@/lib/dates";
import { CAUGHT_EYE, TWIST_MAX, type MakeByPreset } from "@/lib/ideas-shared";
import { parseReelLink } from "@/lib/reel-link";

const PRESETS: { key: MakeByPreset; label: string }[] = [
  { key: "this_week", label: "This week" },
  { key: "next_week", label: "Next week" },
  { key: "picked", label: "Pick a date" },
];

export type IdeaFormInitial = {
  ideaId: string;
  reel_url: string;
  caught_eye: string[];
  twist: string | null;
  make_by: string;
  post_on: string | null;
};

/** Which make-by button to preselect when editing: a preset only if it still lands on the saved date. */
function initialPreset(initial: IdeaFormInitial | undefined, dates: PresetDates): MakeByPreset {
  if (!initial) return "this_week";
  if (initial.make_by === dates.thisWeek) return "this_week";
  if (initial.make_by === dates.nextWeek) return "next_week";
  return "picked";
}

/** Add a Reel form; with `initial` it becomes the Edit form, pre-filled. */
export function IdeaForm({ boardId, dates, initial }: { boardId: string; dates: PresetDates; initial?: IdeaFormInitial }) {
  const editing = initial !== undefined;
  const [state, formAction, pending] = useActionState<SaveIdeaState, FormData>(editing ? updateIdea : saveIdea, {
    errors: {},
  });

  const startPreset = initialPreset(initial, dates);
  const [reelUrl, setReelUrl] = useState(initial?.reel_url ?? "");
  const [linkError, setLinkError] = useState<string | null>(null);
  const [pasteHint, setPasteHint] = useState<string | null>(null);
  const [caughtEye, setCaughtEye] = useState<string[]>(initial?.caught_eye ?? []);
  const [twist, setTwist] = useState(initial?.twist ?? "");
  const [preset, setPreset] = useState<MakeByPreset>(startPreset);
  const [pickedDate, setPickedDate] = useState(startPreset === "picked" && initial ? initial.make_by : "");
  const [showPostDate, setShowPostDate] = useState(Boolean(initial?.post_on));
  const [postOn, setPostOn] = useState(initial?.post_on ?? "");
  const [clientErrors, setClientErrors] = useState<SaveIdeaState["errors"]>({});

  // An existing make-by date in the past may be kept as it is; new dates must be today or later.
  const keptPastDate = initial && initial.make_by < dates.today ? initial.make_by : null;
  const backHref = editing ? `/b/${boardId}/i/${initial.ideaId}` : `/b/${boardId}`;

  const linkRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const counted = useRef(false);

  // Count openings of Add a Reel only (not edits).
  useEffect(() => {
    if (editing || counted.current) return;
    counted.current = true;
    recordAddOpened(boardId);
  }, [boardId, editing]);

  // Server errors take over once the server has answered.
  useEffect(() => {
    setLinkError(state.errors.reel_url ?? null);
    setClientErrors(state.errors);
  }, [state]);

  const makeBy = preset === "this_week" ? dates.thisWeek : preset === "next_week" ? dates.nextWeek : pickedDate;
  const errors = clientErrors;

  async function paste() {
    setPasteHint(null);
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) throw new Error("empty");
      setReelUrl(text.trim());
      const parsed = parseReelLink(text);
      setLinkError(parsed.ok ? null : parsed.error);
    } catch {
      setPasteHint("Couldn't read the clipboard. Tap and hold the box, then tap Paste.");
      linkRef.current?.focus();
    }
  }

  function toggleChip(key: string) {
    setCaughtEye((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  }

  function choosePreset(key: MakeByPreset) {
    setPreset(key);
    setClientErrors((e) => ({ ...e, make_by: undefined }));
    if (key === "picked") {
      requestAnimationFrame(() => {
        const input = dateRef.current;
        if (!input) return;
        input.focus();
        try {
          input.showPicker?.();
        } catch {
          /* some browsers only open the picker on a direct tap */
        }
      });
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: SaveIdeaState["errors"] = {};
    const parsed = parseReelLink(reelUrl);
    if (!parsed.ok) next.reel_url = parsed.error;
    if (preset === "picked" && !pickedDate) next.make_by = "Pick a make-by date.";
    else if (preset === "picked" && pickedDate < dates.today && pickedDate !== keptPastDate)
      next.make_by = "Pick today or a later date.";
    if (showPostDate && postOn && makeBy && postOn < makeBy) next.post_on = "Post date can't be before the make-by date.";

    setLinkError(next.reel_url ?? null);
    setClientErrors(next);
    if (Object.keys(next).length > 0) {
      if (next.reel_url) linkRef.current?.focus();
      return;
    }
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  return (
    <form className="screen form-screen" onSubmit={onSubmit} noValidate>
      <header className="topbar">
        <Link href={backHref} className="back-link">
          Cancel
        </Link>
      </header>

      <h1 className="page-title">{editing ? "Edit idea" : "Add a Reel"}</h1>

      <div className="form-body">
        <input type="hidden" name="board_id" value={boardId} />
        {editing && <input type="hidden" name="idea_id" value={initial.ideaId} />}

        {/* Reel link */}
        <div className="field">
          <label className="label" htmlFor="reel_url">
            Reel link
          </label>
          <div className="input-row">
            <input
              ref={linkRef}
              id="reel_url"
              name="reel_url"
              className={`input${linkError ? " input-invalid" : ""}`}
              type="url"
              inputMode="url"
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder="instagram.com/reel/…"
              value={reelUrl}
              aria-invalid={linkError ? true : undefined}
              aria-describedby={linkError ? "reel_url-error" : undefined}
              onChange={(e) => {
                setReelUrl(e.target.value);
                if (linkError) setLinkError(null);
                setPasteHint(null);
              }}
              onBlur={() => {
                if (!reelUrl.trim()) return;
                const parsed = parseReelLink(reelUrl);
                setLinkError(parsed.ok ? null : parsed.error);
              }}
            />
            <button type="button" className="btn-secondary" onClick={paste}>
              Paste
            </button>
          </div>
          {linkError && (
            <p id="reel_url-error" className="error" role="alert">
              {linkError}
            </p>
          )}
          {pasteHint && !linkError && <p className="hint">{pasteHint}</p>}
        </div>

        {/* What caught my eye */}
        <fieldset className="field">
          <legend className="label">
            What caught my eye <span className="optional">optional</span>
          </legend>
          <div className="chips">
            {CAUGHT_EYE.map((c) => {
              const on = caughtEye.includes(c.key);
              return (
                <button
                  key={c.key}
                  type="button"
                  className="chip chip-toggle"
                  aria-pressed={on}
                  onClick={() => toggleChip(c.key)}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
          {caughtEye.map((k) => (
            <input key={k} type="hidden" name="caught_eye" value={k} />
          ))}
        </fieldset>

        {/* My twist */}
        <div className="field">
          <label className="label" htmlFor="twist">
            My twist <span className="optional">optional</span>
          </label>
          <input
            id="twist"
            name="twist"
            className={`input${errors.twist ? " input-invalid" : ""}`}
            type="text"
            maxLength={TWIST_MAX}
            autoComplete="off"
            enterKeyHint="done"
            placeholder="How I'd do it differently"
            value={twist}
            onChange={(e) => setTwist(e.target.value)}
          />
          <div className="field-foot">
            {errors.twist ? <p className="error">{errors.twist}</p> : <span />}
            <span className="counter">
              {twist.length}/{TWIST_MAX}
            </span>
          </div>
        </div>

        {/* Make by */}
        <fieldset className="field">
          <legend className="label">Make by</legend>
          <div className="segmented">
            {PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                className="seg-btn"
                aria-pressed={preset === p.key}
                onClick={() => choosePreset(p.key)}
              >
                {p.label}
              </button>
            ))}
          </div>
          <input type="hidden" name="make_by_preset" value={preset} />
          {preset === "picked" && (
            <input
              ref={dateRef}
              name="make_by"
              className={`input input-date${errors.make_by ? " input-invalid" : ""}`}
              type="date"
              min={keptPastDate ?? dates.today}
              value={pickedDate}
              aria-label="Make-by date"
              onChange={(e) => {
                setPickedDate(e.target.value);
                setClientErrors((er) => ({ ...er, make_by: undefined }));
              }}
            />
          )}
          {errors.make_by ? (
            <p className="error" role="alert">
              {errors.make_by}
            </p>
          ) : (
            <p className="chosen-date">{makeBy ? `Make by ${formatDate(makeBy, dates.today)}` : "No date picked yet"}</p>
          )}
        </fieldset>

        {/* Post date (optional) */}
        <div className="field">
          {showPostDate ? (
            <>
              <label className="label" htmlFor="post_on">
                Post on <span className="optional">optional</span>
              </label>
              <div className="input-row">
                <input
                  id="post_on"
                  name="post_on"
                  className={`input input-date${errors.post_on ? " input-invalid" : ""}`}
                  type="date"
                  min={makeBy || dates.today}
                  value={postOn}
                  onChange={(e) => {
                    setPostOn(e.target.value);
                    setClientErrors((er) => ({ ...er, post_on: undefined }));
                  }}
                />
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setShowPostDate(false);
                    setPostOn("");
                    setClientErrors((er) => ({ ...er, post_on: undefined }));
                  }}
                >
                  Remove
                </button>
              </div>
              {errors.post_on && (
                <p className="error" role="alert">
                  {errors.post_on}
                </p>
              )}
            </>
          ) : (
            <button type="button" className="text-btn" onClick={() => setShowPostDate(true)}>
              + Add post date
            </button>
          )}
        </div>

        {errors.form && (
          <p className="error" role="alert">
            {errors.form}
          </p>
        )}
      </div>

      <div className="bottom-bar">
        <button type="submit" className="btn-main" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}
