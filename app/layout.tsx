import type { Metadata } from "next";
import "./globals.css";
import HomeNavigation from "@/components/home-navigation";

export const metadata: Metadata = {
  title: { default: "OKK — Open Developer Infrastructure", template: "%s · OKK" },
  description: "An open developer portal and API platform for documentation, identity, API keys, usage metering and observable workflows.",
  applicationName: "OKK",
  icons: { icon: "/brand/okk-favicon.svg", shortcut: "/brand/okk-favicon.svg" },
  openGraph: {
    title: "OKK — Open Developer Infrastructure",
    description: "Read the contract. Ship with signals.",
    type: "website",
    images: ["/brand/okk-social-banner.svg"]
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><HomeNavigation />{children}</body></html>;
}
