import "server-only";
import { randomBytes } from "node:crypto";
import { db } from "./db";

export const BOARD_COOKIE = "board_id";

export const BOARD_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 400, // ~13 months, the longest browsers allow
};

const BOARD_ID_PATTERN = /^[A-Za-z0-9_-]{16,64}$/;

export function isValidBoardId(id: string | undefined): id is string {
  return typeof id === "string" && BOARD_ID_PATTERN.test(id);
}

/** 128 random bits as URL-safe text: 22 characters, unguessable. */
function newBoardId() {
  return randomBytes(16).toString("base64url");
}

export async function createBoard(): Promise<string> {
  const id = newBoardId();
  await db()`INSERT INTO boards (id) VALUES (${id})`;
  return id;
}

export async function boardExists(id: string | undefined): Promise<boolean> {
  if (!isValidBoardId(id)) return false;
  const rows = await db()`SELECT 1 FROM boards WHERE id = ${id} LIMIT 1`;
  return rows.length > 0;
}
