import { notFound } from "next/navigation";
import { boardExists } from "@/lib/boards";
import { presetDates } from "@/lib/dates";
import { AddReelForm } from "@/components/AddReelForm";

export default async function AddPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await boardExists(id))) notFound();

  return <AddReelForm boardId={id} dates={presetDates()} />;
}
