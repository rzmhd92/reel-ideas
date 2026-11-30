"use client";

import { useEffect } from "react";
import { rememberBoard } from "@/app/actions";

export function RememberBoard({ id }: { id: string }) {
  useEffect(() => {
    rememberBoard(id);
  }, [id]);
  return null;
}
