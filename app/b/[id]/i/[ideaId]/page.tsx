import Link from "next/link";
import { notFound } from "next/navigation";
import { boardExists } from "@/lib/boards";
import { getIdea } from "@/lib/ideas";

export default async function IdeaPage({ params }: { params: Promise<{ id: string; ideaId: string }> }) {
  const { id, ideaId } = await params;
  if (!(await boardExists(id))) notFound();
  const idea = await getIdea(id, ideaId);

  return (
    <main className="screen">
      <Link href={`/b/${id}`} className="back-link">
        ← Back to board
      </Link>
      <h1 className="page-title">{idea ? "Idea — coming next" : "Idea not found"}</h1>
    </main>
  );
}
