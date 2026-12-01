"use client";

import { useState } from "react";
import { CalendarNote, CheckIcon } from "./CalendarNote";

/**
 * One main button + one small text link, chosen on the server from the User-Agent (no flicker):
 * - iPhone (any iOS browser): "Add to my Calendar" opens the server-built .ics (Safari shows
 *   "Add to Calendar"); "Use Google Calendar instead" is the text link.
 * - Everything else: "Add to Google Calendar" opens Google's pre-filled event form (new tab);
 *   "Download calendar file (.ics)" is the text link.
 *
 * Each tap is recorded by its route itself (calendar_added_at = "opened"), so there is exactly
 * one request and nothing on the page can cancel it. Do NOT add router.refresh(), router.push()
 * or a fetch here: a refresh that runs while the .ics is still loading (cold server) can fall
 * back to a full page reload, which cancels the file on iPhone Safari.
 *
 * The only client work is a local state flip that shows the note. It adds a sibling element
 * and never remounts the links, so the browser's navigation carries on untouched.
 *
 * justSaved (arrived from Save on Add a Reel, ?saved=1): until the calendar is opened, a
 * "Saved… one more step" line sits right above the main button, inside the sticky bar so it is
 * always on screen. The same tap flip removes it (another sibling; the links stay put).
 */
export function AddToCalendar({
  icsHref,
  googleHref,
  opened,
  ios,
  justSaved = false,
}: {
  icsHref: string;
  googleHref: string;
  opened: boolean;
  ios: boolean;
  justSaved?: boolean;
}) {
  const [tapped, setTapped] = useState(false);
  const onTap = () => setTapped(true);
  const done = opened || tapped;

  return (
    <>
      {done && (
        <div className="idea-cal-note">
          <CalendarNote />
        </div>
      )}
      <div className="bottom-bar">
        {justSaved && !done && (
          <p className="saved-note" role="status">
            <CheckIcon />
            <span>Saved to your board. Want a reminder? Add it to your calendar.</span>
          </p>
        )}
        {ios ? (
          <>
            <a href={icsHref} className="btn-main" onClick={onTap}>
              Add to my Calendar
            </a>
            <a href={googleHref} className="cal-alt-link" target="_blank" rel="noopener noreferrer" onClick={onTap}>
              Use Google Calendar instead
            </a>
          </>
        ) : (
          <>
            <a href={googleHref} className="btn-main" target="_blank" rel="noopener noreferrer" onClick={onTap}>
              Add to Google Calendar
            </a>
            <a href={icsHref} className="cal-alt-link" download="reel-idea.ics" onClick={onTap}>
              Download calendar file (.ics)
            </a>
          </>
        )}
      </div>
    </>
  );
}
