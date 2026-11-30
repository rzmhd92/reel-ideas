import { APP_NAME } from "@/app/config";
import { startNewBoard } from "@/app/actions";

export default function BoardNotFound() {
  return (
    <main className="screen">
      <p className="app-name">{APP_NAME}</p>

      <section className="content">
        <h1 className="page-title">Board not found</h1>
        <p className="fine-print">Check the link, or start a new board.</p>
      </section>

      <form action={startNewBoard} className="bottom-bar">
        <button type="submit" className="btn-main">
          Start a new board
        </button>
      </form>
    </main>
  );
}
