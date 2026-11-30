"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { BOARD_COOKIE, BOARD_COOKIE_OPTIONS, boardExists, createBoard } from "@/lib/boards";

/** "Start a new board" button on Board not found. */
export async function startNewBoard() {
  const id = await createBoard();
  (await cookies()).set(BOARD_COOKIE, id, BOARD_COOKIE_OPTIONS);
  redirect(`/b/${id}`);
}

/** Remember a board opened by its link, so / reopens it next time. */
export async function rememberBoard(id: string) {
  if (await boardExists(id)) {
    (await cookies()).set(BOARD_COOKIE, id, BOARD_COOKIE_OPTIONS);
  }
}
