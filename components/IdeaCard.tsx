import Link from "next/link";
import { formatDate } from "@/lib/dates";
import { CAUGHT_EYE_LABEL } from "@/lib/ideas-shared";
import type { Idea } from "@/lib/ideas";
import { CalendarNote } from "./CalendarNote";
import { shortReelLink } from "@/lib/reel-link";

export function IdeaCard({ idea, boardId, today }: { idea: Idea; boardId: string; today: string }) {
  const overdue = !idea.made_at && idea.make_by < today;
  return (
    <article className="idea-card">
      {idea.caught_eye.length > 0 && (
        <ul className="chips chips-static" aria-label="What caught my eye">
          {idea.caught_eye.map((k) => (
            <li key={k} className="chip">
              {CAUGHT_EYE_LABEL[k] ?? k}
            </li>
          ))}
        </ul>
      )}

      <Link href={`/b/${boardId}/i/${idea.id}`} className={`idea-twist card-link${idea.twist ? "" : " is-empty"}`}>
        {idea.twist ?? "No twist yet"}
      </Link>

      <p className={`idea-date${overdue ? " is-overdue" : ""}`}>Make by {formatDate(idea.make_by, today)}</p>

      {idea.calendar_added_at && <CalendarNote />}

      <a className="idea-reel" href={idea.reel_url} target="_blank" rel="noopener noreferrer">
        {shortReelLink(idea.reel_url)}
      </a>
    </article>
  );
}
