import type { Metadata } from "next";
import "./globals.css";
import HomeNavigation from "@/components/home-navigation";

export const metadata: Metadata = {
  title: { default: "OKK — Open Developer Platform", template: "%s · OKK" },
  description: "A focused developer platform for API documentation, developer tools and open collaboration.",
  applicationName: "OKK",
  openGraph: {
    title: "OKK — Open Developer Platform",
    description: "Build the web. Make it better.",
    type: "website"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><HomeNavigation />{children}</body></html>;
}
