const STEPS = [
  "Paste a Reel link",
  "Tap what caught your eye + add your twist",
  "Pick a make-by date, then add it to your calendar in one tap",
];

/** Empty Board: what this is and how it works. */
export function Landing() {
  return (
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
  );
}
