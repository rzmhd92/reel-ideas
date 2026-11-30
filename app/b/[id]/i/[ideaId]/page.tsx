import Link from "next/link";
import { notFound } from "next/navigation";
import { boardExists } from "@/lib/boards";
import { formatDate, todayIST } from "@/lib/dates";
import { CAUGHT_EYE_LABEL } from "@/lib/ideas-shared";
import { getIdea } from "@/lib/ideas";
import { AddToCalendar } from "@/components/AddToCalendar";

export default async function IdeaPage({ params }: { params: Promise<{ id: string; ideaId: string }> }) {
  const { id, ideaId } = await params;
  if (!(await boardExists(id))) notFound();
  const idea = await getIdea(id, ideaId);

  if (!idea) {
    return (
      <main className="screen">
        <Link href={`/b/${id}`} className="back-link">
          ← Back to board
        </Link>
        <h1 className="page-title">Idea not found</h1>
      </main>
    );
  }

  const today = todayIST();
  const overdue = !idea.made_at && idea.make_by < today;

  return (
    <main className="screen">
      <Link href={`/b/${id}`} className="back-link">
        ← Back to board
      </Link>

      <article className="content idea-detail">
        {idea.caught_eye.length > 0 && (
          <ul className="chips chips-static" aria-label="What caught my eye">
            {idea.caught_eye.map((k) => (
              <li key={k} className="chip">
                {CAUGHT_EYE_LABEL[k] ?? k}
              </li>
            ))}
          </ul>
        )}

        <h1 className={`page-title idea-title${idea.twist ? "" : " is-empty"}`}>{idea.twist ?? "No twist yet"}</h1>

        <dl className="idea-facts">
          <div className="fact">
            <dt>Make by</dt>
            <dd className={overdue ? "is-overdue" : undefined}>{formatDate(idea.make_by, today)}</dd>
          </div>
          <div className="fact">
            <dt>Post on</dt>
            <dd className={idea.post_on ? undefined : "is-muted"}>
              {idea.post_on ? formatDate(idea.post_on, today) : "Not set"}
            </dd>
          </div>
        </dl>

        <a className="btn-secondary btn-block" href={idea.reel_url} target="_blank" rel="noopener noreferrer">
          Open Reel in Instagram
        </a>
      </article>

      <AddToCalendar href={`/b/${id}/i/${idea.id}/calendar.ics`} added={idea.calendar_added_at !== null} />
    </main>
  );
}
