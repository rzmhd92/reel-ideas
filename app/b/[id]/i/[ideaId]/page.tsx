import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { boardExists } from "@/lib/boards";
import { formatDate, todayIST } from "@/lib/dates";
import { isIOSDevice } from "@/lib/device";
import { CAUGHT_EYE_LABEL } from "@/lib/ideas-shared";
import { getIdea } from "@/lib/ideas";
import { setMade } from "@/app/actions";
import { AddToCalendar } from "@/components/AddToCalendar";
import { DeleteIdea } from "@/components/DeleteIdea";
import { PendingButton } from "@/components/PendingButton";

export default async function IdeaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; ideaId: string }>;
  searchParams: Promise<{ saved?: string | string[] }>;
}) {
  const { id, ideaId } = await params;
  const justSaved = (await searchParams).saved === "1";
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
  const ios = isIOSDevice((await headers()).get("user-agent"));

  return (
    <main className="screen">
      <header className="topbar topbar-split">
        <Link href={`/b/${id}`} className="back-link">
          ← Back to board
        </Link>
        <Link href={`/b/${id}/i/${idea.id}/edit`} className="back-link">
          Edit
        </Link>
      </header>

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
          {idea.made_at && (
            <div className="fact">
              <dt>Made</dt>
              <dd>{formatDate(idea.made_at.slice(0, 10), today)}</dd>
            </div>
          )}
        </dl>

        <a className="btn-secondary btn-block" href={idea.reel_url} target="_blank" rel="noopener noreferrer">
          Open Reel in Instagram
        </a>

        <div className="idea-actions">
          <form action={setMade}>
            <input type="hidden" name="board_id" value={id} />
            <input type="hidden" name="idea_id" value={idea.id} />
            <input type="hidden" name="made" value={idea.made_at ? "0" : "1"} />
            <PendingButton className="btn-secondary btn-block" pendingLabel="Saving…">
              {idea.made_at ? "Mark as not made" : "Mark as made"}
            </PendingButton>
          </form>
          <DeleteIdea boardId={id} ideaId={idea.id} />
        </div>
      </article>

      <AddToCalendar
        icsHref={`/b/${id}/i/${idea.id}/calendar.ics`}
        googleHref={`/b/${id}/i/${idea.id}/google`}
        opened={idea.calendar_added_at !== null}
        ios={ios}
        justSaved={justSaved}
      />
    </main>
  );
}
