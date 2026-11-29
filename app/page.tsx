import Link from "next/link";
import { APP_NAME } from "./config";

export default function BoardPage() {
  return (
    <main className="screen">
      <h1 className="title">{APP_NAME}</h1>

      <section className="empty">
        <p>
          Paste a Reel you saved, note what caught your eye and your twist, and pick a make-by date
          that goes straight into your phone calendar.
        </p>
      </section>

      <div className="bottom-bar">
        <Link href="/add" className="btn-primary">
          + Add a Reel
        </Link>
      </div>
    </main>
  );
}
