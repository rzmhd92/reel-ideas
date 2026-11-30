import { notFound } from "next/navigation";
import { boardExists } from "@/lib/boards";
import { presetDates } from "@/lib/dates";
import { IdeaForm } from "@/components/IdeaForm";

export default async function AddPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await boardExists(id))) notFound();

  return <IdeaForm boardId={id} dates={presetDates()} />;
}
