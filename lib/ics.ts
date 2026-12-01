// Builds a one-event iCalendar (.ics) file — RFC 5545.

import { addDays } from "./dates";

export type IcsIdea = {
  ideaId: string;
  twist: string | null;
  makeBy: string; // YYYY-MM-DD
  reelUrl: string;
  boardUrl: string;
};

export function icsTitle(twist: string | null): string {
  return `Make: ${twist?.trim() || "Reel idea"}`;
}

/** Escapes TEXT values: backslash, semicolon, comma, newline. */
function escapeText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/** Folds a content line to at most 75 octets per line, never splitting a UTF-8 character. */
function fold(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let current = "";
  let bytes = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    const limit = parts.length === 0 ? 75 : 74; // continuation lines start with a space
    if (bytes + size > limit) {
      parts.push(current);
      current = "";
      bytes = 0;
    }
    current += char;
    bytes += size;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

function compactDate(iso: string): string {
  return iso.replace(/-/g, "");
}

function utcStamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export function buildIdeaIcs(idea: IcsIdea, now: Date = new Date()): string {
  const title = escapeText(icsTitle(idea.twist));
  const description = escapeText(`Reel: ${idea.reelUrl}\nBoard: ${idea.boardUrl}`);

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Reel Ideas//Board v1//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${idea.ideaId}@reel-ideas`,
    `DTSTAMP:${utcStamp(now)}`,
    // All-day event: DTEND is the (exclusive) next day
    `DTSTART;VALUE=DATE:${compactDate(idea.makeBy)}`,
    `DTEND;VALUE=DATE:${compactDate(addDays(idea.makeBy, 1))}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description}`,
    `URL:${idea.reelUrl}`,
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${title}`,
    // 9 hours after the start of the all-day event = 9:00 AM on the day, in the phone's time zone (IST)
    "TRIGGER:PT9H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.map(fold).join("\r\n") + "\r\n";
}
