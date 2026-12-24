import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MoodShift — a little space to feel more like you",
  description: "Connect, reflect, discover and grow with MoodShift.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
