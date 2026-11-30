// Builds a Google Calendar "create event" link (pre-filled event form) for an idea.

import { icsTitle } from "./ics";

export type GoogleCalendarIdea = {
  twist: string | null;
  makeBy: string; // YYYY-MM-DD
  reelUrl: string;
  boardUrl: string;
};

/**
 * A timed event, 09:00–09:15 IST on the make-by date, so Google's default reminder lands around
 * 9 AM (a Google link can't set a custom alert). Title and details match the .ics.
 */
export function buildGoogleCalendarUrl(idea: GoogleCalendarIdea): string {
  const day = idea.makeBy.replace(/-/g, "");
  const params: [string, string][] = [
    ["action", "TEMPLATE"],
    ["text", icsTitle(idea.twist)],
    ["dates", `${day}T090000/${day}T091500`],
    ["ctz", "Asia/Kolkata"],
    ["details", `Reel: ${idea.reelUrl}\nBoard: ${idea.boardUrl}`],
  ];
  const query = params.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
  return `https://calendar.google.com/calendar/render?${query}`;
}
