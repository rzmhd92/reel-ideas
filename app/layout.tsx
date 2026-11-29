import type { Metadata, Viewport } from "next";
import "./globals.css";

import { APP_NAME } from "./config";

export const metadata: Metadata = {
  title: APP_NAME,
  description: "Turn saved Reels into your own posts, with a make-by date in your calendar.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F5F6F8",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
