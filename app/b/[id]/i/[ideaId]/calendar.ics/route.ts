import { NextResponse, type NextRequest } from "next/server";
import { isValidBoardId } from "@/lib/boards";
import { buildIdeaIcs } from "@/lib/ics";
import { markCalendarAdded } from "@/lib/ideas";

export const dynamic = "force-dynamic";

/**
 * "Add to my Calendar": records that the .ics was opened (calendar_added_at) and serves it.
 * Recording here keeps it to one request that the page can't interrupt. no-store so every tap
 * reaches the server and gets a fresh file.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string; ideaId: string }> }) {
  const { id, ideaId } = await params;
  const idea = isValidBoardId(id) ? await markCalendarAdded(id, ideaId) : null;
  if (!idea) return new NextResponse("Idea not found", { status: 404 });

  const boardUrl = new URL(`/b/${id}`, request.url).toString();
  const ics = buildIdeaIcs({
    ideaId: idea.id,
    twist: idea.twist,
    makeBy: idea.make_by,
    reelUrl: idea.reel_url,
    boardUrl,
  });

  return new NextResponse(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="reel-idea.ics"',
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
