import Link from "next/link";
import { notFound } from "next/navigation";
import { boardExists } from "@/lib/boards";

export default async function AddPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await boardExists(id))) notFound();

  return (
    <main className="screen">
      <Link href={`/b/${id}`} className="back-link">
        ← Back to board
      </Link>
      <h1 className="page-title">Add a Reel — coming next</h1>
    </main>
  );
}
