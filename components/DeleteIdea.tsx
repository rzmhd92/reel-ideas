"use client";

import { useRef } from "react";
import { deleteIdea } from "@/app/actions";
import { PendingButton } from "./PendingButton";

/** Delete button that asks "Delete this idea?" (Delete / Cancel) first. */
export function DeleteIdea({ boardId, ideaId }: { boardId: string; ideaId: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button type="button" className="btn-secondary btn-block btn-danger" onClick={() => dialogRef.current?.showModal()}>
        Delete
      </button>

      <dialog ref={dialogRef} className="confirm" aria-labelledby="confirm-delete-title">
        <form action={deleteIdea}>
          <input type="hidden" name="board_id" value={boardId} />
          <input type="hidden" name="idea_id" value={ideaId} />
          <p id="confirm-delete-title" className="confirm-title">
            Delete this idea?
          </p>
          <p className="confirm-body">This can&apos;t be undone.</p>
          <div className="confirm-actions">
            <button type="button" className="btn-secondary" onClick={() => dialogRef.current?.close()}>
              Cancel
            </button>
            <PendingButton className="btn-danger-solid" pendingLabel="Deleting…">
              Delete
            </PendingButton>
          </div>
        </form>
      </dialog>
    </>
  );
}
