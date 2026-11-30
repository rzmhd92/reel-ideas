import type { Metadata } from "next";

// Boards are private to their link: keep them out of search engines.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function BoardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
