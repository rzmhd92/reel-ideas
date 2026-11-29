import Link from "next/link";

export default function AddPage() {
  return (
    <main className="screen">
      <Link href="/" className="back-link">
        ← Back to board
      </Link>
      <h1 className="page-title">Add a Reel — coming next</h1>
    </main>
  );
}
