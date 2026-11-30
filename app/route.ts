import { NextResponse, type NextRequest } from "next/server";
import { BOARD_COOKIE, BOARD_COOKIE_OPTIONS, boardExists, createBoard } from "@/lib/boards";

export const dynamic = "force-dynamic";

/** / opens the remembered board, or creates a new one. */
export async function GET(request: NextRequest) {
  const saved = request.cookies.get(BOARD_COOKIE)?.value;
  const id = saved && (await boardExists(saved)) ? saved : await createBoard();

  const response = NextResponse.redirect(new URL(`/b/${id}`, request.url));
  response.cookies.set(BOARD_COOKIE, id, BOARD_COOKIE_OPTIONS);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
