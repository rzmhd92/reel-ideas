/** Shared skeleton for the Add and Edit forms: top bar, title, a few fields, Save. */
export function FormLoading({ label }: { label: string }) {
  return (
    <main className="screen" aria-busy="true">
      <p className="sr-only" role="status">
        {label}
      </p>
      <header className="topbar" style={{ marginTop: 0 }}>
        <span className="skel skel-line" style={{ width: 64, height: 18, margin: "13px 0" }} />
      </header>
      <section className="content skel-stack" style={{ paddingTop: 12 }}>
        <span className="skel skel-title" style={{ width: "55%" }} />
        <span className="skel skel-line" style={{ width: 90, marginTop: 12 }} />
        <span className="skel skel-field" />
        <span className="skel skel-line" style={{ width: 150, marginTop: 12 }} />
        <span className="skel skel-field" />
        <span className="skel skel-line" style={{ width: 110, marginTop: 12 }} />
        <span className="skel skel-field" />
      </section>
      <div className="bottom-bar">
        <span className="skel skel-btn-main" />
      </div>
    </main>
  );
}
