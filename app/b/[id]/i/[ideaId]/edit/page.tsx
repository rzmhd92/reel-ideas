import Link from "next/link";
import { notFound } from "next/navigation";
import { boardExists } from "@/lib/boards";
import { presetDates } from "@/lib/dates";
import { getIdea } from "@/lib/ideas";
import { IdeaForm } from "@/components/IdeaForm";

export default async function EditIdeaPage({ params }: { params: Promise<{ id: string; ideaId: string }> }) {
  const { id, ideaId } = await params;
  if (!(await boardExists(id))) notFound();
  const idea = await getIdea(id, ideaId);

  if (!idea) {
    return (
      <main className="screen">
        <Link href={`/b/${id}`} className="back-link">
          ← Back to board
        </Link>
        <h1 className="page-title">Idea not found</h1>
      </main>
    );
  }

  return (
    <IdeaForm
      boardId={id}
      dates={presetDates()}
      initial={{
        ideaId: idea.id,
        reel_url: idea.reel_url,
        caught_eye: idea.caught_eye,
        twist: idea.twist,
        make_by: idea.make_by,
        post_on: idea.post_on,
      }}
    />
  );
}
