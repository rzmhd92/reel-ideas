import Link from "next/link";
import { APP_NAME } from "./config";

const STEPS = [
  "Paste a Reel link",
  "Tap what caught your eye + add your twist",
  "Pick a make-by date — it goes into your calendar",
];

export default function BoardPage() {
  return (
    <main className="screen">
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
        <Link href="/add" className="btn-main">
          + Add a Reel
        </Link>
      </div>
    </main>
  );
}
