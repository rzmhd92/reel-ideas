import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { APP_NAME } from "@/app/config";
import { BOARD_COOKIE, boardExists } from "@/lib/boards";
import { RememberBoard } from "@/components/RememberBoard";

const STEPS = [
  "Paste a Reel link",
  "Tap what caught your eye + add your twist",
  "Pick a make-by date — it goes into your calendar",
];

export default async function BoardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await boardExists(id))) notFound();

  const remembered = (await cookies()).get(BOARD_COOKIE)?.value;

  return (
    <main className="screen">
      {remembered !== id && <RememberBoard id={id} />}
      <p className="app-name">{APP_NAME}</p>

      <section className="content">
        <h1 className="headline">Turn saved Reels into Reels you actually make</h1>

        <ol className="steps">
          {STEPS.map((text, i) => (
            <li key={text} className="step">
              <span className="step-num" aria-hidden="true">
                {i + 1}
              </span>
              <span className="step-text">{text}</span>
            </li>
          ))}
        </ol>

        <p className="fine-print">No sign-up. Your board is private to your link.</p>
      </section>

      <div className="bottom-bar">
        <Link href={`/b/${id}/add`} className="btn-main">
          + Add a Reel
        </Link>
      </div>
    </main>
  );
}
