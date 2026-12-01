/** Idea skeleton: shows at once while the idea loads (no spinner). */
export default function IdeaLoading() {
  return (
    <main className="screen" aria-busy="true">
      <p className="sr-only" role="status">
        Loading idea…
      </p>
      <header className="topbar topbar-split">
        <span className="skel skel-line" style={{ width: 130, height: 18, margin: "13px 0" }} />
        <span className="skel skel-line" style={{ width: 36, height: 18, margin: "13px 0" }} />
      </header>
      <article className="content skel-stack" style={{ paddingTop: 24 }}>
        <span className="skel skel-line" style={{ width: 70, height: 26, borderRadius: 999 }} />
        <span className="skel skel-title" />
        <span className="skel skel-block" />
        <span className="skel skel-btn" />
        <span className="skel skel-btn" />
      </article>
      <div className="bottom-bar">
        <span className="skel skel-btn-main" />
      </div>
    </main>
  );
}
