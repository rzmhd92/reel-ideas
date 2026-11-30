"use client";

import { useEffect, useRef, useState } from "react";

/**
 * "Save my board link": opens the phone's share sheet (Notes, Messages, WhatsApp, Copy…).
 * Where there's no share sheet (most laptops) it copies the link instead; if that fails too,
 * it shows the link in a box the user can select and copy by hand.
 */
export function SaveBoardLink({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const [showField, setShowField] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  useEffect(() => {
    if (showField) fieldRef.current?.select();
  }, [showField]);

  async function copyLink() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("no clipboard");
      await navigator.clipboard.writeText(url);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setShowField(true);
    }
  }

  async function onClick() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text: title, url });
        return;
      } catch (err) {
        // Closing the share sheet is not an error.
        if (err instanceof DOMException && err.name === "AbortError") return;
        // Sharing blocked or unsupported for this data: fall back to copying.
      }
    }
    await copyLink();
  }

  return (
    <div className="save-link">
      <button type="button" className="btn-secondary btn-small" onClick={onClick} aria-live="polite">
        {copied ? "Link copied" : "Save my board link"}
      </button>
      {showField && (
        <input
          ref={fieldRef}
          className="input save-link-field"
          type="text"
          readOnly
          value={url}
          aria-label="Your board link"
          onFocus={(e) => e.currentTarget.select()}
        />
      )}
    </div>
  );
}
