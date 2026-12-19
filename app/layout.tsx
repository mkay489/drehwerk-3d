import type { Metadata, Viewport } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/manrope";
import "./styles/base.css";
import "./styles/header-hero.css";
import "./styles/idea-ride.css";
import "./styles/reaction-carousel.css";
import "./styles/making.css";
import "./styles/interaction.css";
import "./styles/contact-responsive.css";
import "./styles/motion.css";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    default: SITE.title,
    template: "%s · Drehwerk",
  },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: "Marlon", url: SITE.githubProfile }],
  keywords: [
    "3D",
    "Three.js",
    "React Three Fiber",
    "WebGL",
    "Interaktion",
    "Demo",
  ],
  openGraph: {
    title: SITE.title,
    description: SITE.description,
    type: "website",
    locale: "de_DE",
    siteName: SITE.name,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f3efe6",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
