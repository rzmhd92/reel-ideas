import { NextResponse, type NextRequest } from "next/server";
import { isValidBoardId } from "@/lib/boards";
import { buildGoogleCalendarUrl } from "@/lib/google-calendar";
import { markCalendarAdded } from "@/lib/ideas";

export const dynamic = "force-dynamic";

/**
 * "Add to Google Calendar": records the open (calendar_added_at, same as the .ics route) and
 * redirects to Google's pre-filled event form. One request; no-store so every tap reaches here.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string; ideaId: string }> }) {
  const { id, ideaId } = await params;
  const idea = isValidBoardId(id) ? await markCalendarAdded(id, ideaId) : null;
  if (!idea) return new NextResponse("Idea not found", { status: 404 });

  const location = buildGoogleCalendarUrl({
    twist: idea.twist,
    makeBy: idea.make_by,
    reelUrl: idea.reel_url,
    boardUrl: new URL(`/b/${id}`, request.url).toString(),
  });

  return new NextResponse(null, {
    status: 302,
    headers: {
      Location: location,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
