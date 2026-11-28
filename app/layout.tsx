import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "OKK — Developer Platform", template: "%s · OKK" },
  description: "API documentation, developer dashboard and secure API access."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}