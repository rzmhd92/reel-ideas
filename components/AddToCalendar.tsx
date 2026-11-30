"use client";

import { useState } from "react";
import { CalendarNote } from "./CalendarNote";

/**
 * Opens the server-built .ics (iPhone Safari shows "Add to Calendar").
 *
 * The tap is recorded by the .ics route itself (calendar_added_at = "opened"), so there is
 * exactly one request and nothing on the page can cancel it. Do NOT add router.refresh(),
 * router.push() or a fetch here: a refresh that runs while the .ics is still loading (cold
 * server) can fall back to a full page reload, which cancels the file on iPhone Safari.
 *
 * The only client work is a local state flip that shows the note. It adds a sibling element
 * and never remounts the <a>, so the browser's navigation to the file carries on untouched.
 */
export function AddToCalendar({ href, opened }: { href: string; opened: boolean }) {
  const [tapped, setTapped] = useState(false);

  return (
    <>
      {(opened || tapped) && (
        <div className="idea-cal-note">
          <CalendarNote />
        </div>
      )}
      <div className="bottom-bar">
        <a href={href} className="btn-main" onClick={() => setTapped(true)}>
          Add to my Calendar
        </a>
      </div>
    </>
  );
}
