/** Board skeleton: shows at once while the board loads (no spinner). */
export default function BoardLoading() {
  return (
    <main className="screen" aria-busy="true">
      <p className="sr-only" role="status">
        Loading your board…
      </p>
      <header className="board-header">
        <div className="board-header-row">
          <span className="skel" style={{ width: 120, height: 40 }} />
          <span className="skel skel-btn" style={{ width: 168 }} />
        </div>
        <span className="skel skel-line" style={{ width: "85%", marginTop: 12 }} />
      </header>
      <section className="content skel-stack">
        <span className="skel skel-line" style={{ width: 110, height: 20 }} />
        <span className="skel skel-block" />
        <span className="skel skel-block" />
      </section>
      <div className="bottom-bar">
        <span className="skel skel-btn-main" />
      </div>
    </main>
  );
}
