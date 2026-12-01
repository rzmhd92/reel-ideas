/** The small check used by the calendar notes. */
export function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Small "Opened in Calendar" note, shown once the .ics has been opened (we can't know if the event was added). */
export function CalendarNote() {
  return (
    <p className="cal-note">
      <CheckIcon />
      Opened in Calendar
    </p>
  );
}
