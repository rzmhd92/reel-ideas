"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarNote } from "./CalendarNote";

/**
 * Opens the server-built .ics (iPhone Safari shows "Add to Calendar").
 * The server records calendar_added_at; we show the note straight away and refresh in the background.
 */
export function AddToCalendar({ href, added }: { href: string; added: boolean }) {
  const router = useRouter();
  const [tapped, setTapped] = useState(false);

  return (
    <>
      {(added || tapped) && (
        <div className="idea-cal-note">
          <CalendarNote />
        </div>
      )}
      <div className="bottom-bar">
        <a
          href={href}
          className="btn-main"
          onClick={() => {
            setTapped(true);
            setTimeout(() => router.refresh(), 1500);
          }}
        >
          Add to my Calendar
        </a>
      </div>
    </>
  );
}
