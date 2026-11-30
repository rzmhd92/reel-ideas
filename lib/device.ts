/**
 * True for iPhone / iPod (and iPads that still say "iPad"), in Safari or any other iOS browser —
 * these open the .ics straight into Apple Calendar. iPads that report as a Mac, Android, laptops
 * and anything unknown get false (Google Calendar first).
 */
export function isIOSDevice(userAgent: string | null | undefined): boolean {
  return /\b(iPhone|iPod|iPad)\b/.test(userAgent ?? "");
}
