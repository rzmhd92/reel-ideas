"use client";

import { useState } from "react";
import { CalendarNote } from "./CalendarNote";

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
 */
export function AddToCalendar({
  icsHref,
  googleHref,
  opened,
  ios,
}: {
  icsHref: string;
  googleHref: string;
  opened: boolean;
  ios: boolean;
}) {
  const [tapped, setTapped] = useState(false);
  const onTap = () => setTapped(true);

  return (
    <>
      {(opened || tapped) && (
        <div className="idea-cal-note">
          <CalendarNote />
        </div>
      )}
      <div className="bottom-bar">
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
