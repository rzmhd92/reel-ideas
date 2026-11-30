import "server-only";
import { db } from "./db";
import type { PresetDates } from "./dates";

export type Idea = {
  id: string;
  reel_url: string;
  caught_eye: string[];
  twist: string | null;
  make_by: string; // YYYY-MM-DD
  make_by_preset: string;
  post_on: string | null;
  made_at: string | null;
  calendar_added_at: string | null; // first time the .ics was opened (not proof the event was added)
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID.test(value);
}

export async function listIdeas(boardId: string): Promise<Idea[]> {
  const rows = await db()`
    SELECT id, reel_url, caught_eye, twist, make_by::text AS make_by, make_by_preset,
           post_on::text AS post_on, made_at::text AS made_at,
           calendar_added_at::text AS calendar_added_at
    FROM ideas
    WHERE board_id = ${boardId}
    ORDER BY make_by ASC, created_at ASC`;
  return rows as Idea[];
}

export async function getIdea(boardId: string, ideaId: string): Promise<Idea | null> {
  if (!UUID.test(ideaId)) return null;
  const rows = await db()`
    SELECT id, reel_url, caught_eye, twist, make_by::text AS make_by, make_by_preset,
           post_on::text AS post_on, made_at::text AS made_at,
           calendar_added_at::text AS calendar_added_at
    FROM ideas
    WHERE board_id = ${boardId} AND id = ${ideaId}`;
  return (rows[0] as Idea) ?? null;
}

/**
 * Records the first time this idea's .ics was opened (calendar_added_at; kept on later taps) and returns it.
 * A website can't see whether the person then tapped Add in Calendar, so this means "opened", not "added".
 */
export async function markCalendarAdded(boardId: string, ideaId: string): Promise<Idea | null> {
  if (!UUID.test(ideaId)) return null;
  const rows = await db()`
    UPDATE ideas SET calendar_added_at = COALESCE(calendar_added_at, now())
    WHERE board_id = ${boardId} AND id = ${ideaId}
    RETURNING id, reel_url, caught_eye, twist, make_by::text AS make_by, make_by_preset,
              post_on::text AS post_on, made_at::text AS made_at,
              calendar_added_at::text AS calendar_added_at`;
  return (rows[0] as Idea) ?? null;
}

export const GROUPS = ["overdue", "this_week", "next_week", "later", "made"] as const;
export type GroupKey = (typeof GROUPS)[number];
export const GROUP_LABEL: Record<GroupKey, string> = {
  overdue: "Overdue",
  this_week: "This week",
  next_week: "Next week",
  later: "Later",
  made: "Made",
};

export function groupIdeas(ideas: Idea[], dates: PresetDates): Record<GroupKey, Idea[]> {
  const groups: Record<GroupKey, Idea[]> = { overdue: [], this_week: [], next_week: [], later: [], made: [] };
  for (const idea of ideas) {
    if (idea.made_at) groups.made.push(idea);
    else if (idea.make_by < dates.today) groups.overdue.push(idea);
    else if (idea.make_by <= dates.thisWeek) groups.this_week.push(idea);
    else if (idea.make_by <= dates.nextWeek) groups.next_week.push(idea);
    else groups.later.push(idea);
  }
  groups.made.sort((a, b) => (b.made_at ?? "").localeCompare(a.made_at ?? ""));
  return groups;
}
