import Image from "next/image";
import Link from "next/link";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import { APP_NAME } from "@/app/config";
import { BOARD_COOKIE, boardExists } from "@/lib/boards";
import { presetDates } from "@/lib/dates";
import { GROUPS, GROUP_LABEL, groupIdeas, listIdeas } from "@/lib/ideas";
import { IdeaCard } from "@/components/IdeaCard";
import { Landing } from "@/components/Landing";
import { RememberBoard } from "@/components/RememberBoard";

export default async function BoardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await boardExists(id))) notFound();

  const [ideas, jar, hdrs] = await Promise.all([listIdeas(id), cookies(), headers()]);
  const remembered = jar.get(BOARD_COOKIE)?.value;
  const dates = presetDates();
  const groups = groupIdeas(ideas, dates);

  // Full board URL for the WhatsApp message, using the address this page was opened on.
  const host = hdrs.get("x-forwarded-host") ?? hdrs.get("host") ?? "";
  const proto = hdrs.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const boardUrl = `${proto}://${host}/b/${id}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`My ${APP_NAME} board: ${boardUrl}`)}`;

  return (
    <main className="screen">
      {remembered !== id && <RememberBoard id={id} />}
      <header className="board-header">
        <div className="board-header-row">
          {ideas.length === 0 ? (
            <Image src="/wordmark.png" alt={APP_NAME} width={150} height={50} priority className="wordmark" />
          ) : (
            <p className="app-name">{APP_NAME}</p>
          )}
          <a className="btn-secondary btn-small" href={whatsappHref} target="_blank" rel="noopener noreferrer">
            Send my board link
          </a>
        </div>
        <p className="board-link-hint">Save this link — it&apos;s the only way back to your board on another device.</p>
      </header>

      {ideas.length === 0 ? (
        <Landing />
      ) : (
        <section className="content board-list">
          <h1 className="sr-only">Your board</h1>
          {GROUPS.filter((g) => g !== "made" && groups[g].length > 0).map((g) => (
            <section key={g} className="group" aria-labelledby={`group-${g}`}>
              <h2 id={`group-${g}`} className="group-title">
                {GROUP_LABEL[g]} <span className="group-count">{groups[g].length}</span>
              </h2>
              <div className="cards">
                {groups[g].map((idea) => (
                  <IdeaCard key={idea.id} idea={idea} boardId={id} today={dates.today} />
                ))}
              </div>
            </section>
          ))}

          {groups.made.length > 0 && (
            <details className="group group-made">
              <summary className="group-title">
                Made <span className="group-count">{groups.made.length}</span>
              </summary>
              <div className="cards">
                {groups.made.map((idea) => (
                  <IdeaCard key={idea.id} idea={idea} boardId={id} today={dates.today} />
                ))}
              </div>
            </details>
          )}
        </section>
      )}

      <div className="bottom-bar">
        <Link href={`/b/${id}/add`} className="btn-main">
          + Add a Reel
        </Link>
      </div>
    </main>
  );
}
