import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Kabutar — Random Chat & Make New Friends Instantly",
    template: "%s | Kabutar",
  },
  description:
    "Kabutar is a modern random chat app to meet strangers, make friends, and chat instantly with real-time messaging. Safe, fast, and anonymous.",
  applicationName: "Kabutar",
  keywords: [
    "random chat",
    "stranger chat",
    "random chat online",
    "meet new people",
    "anonymous chat",
    "kabutar chat",
    "random chat india",
    "chat with strangers",
  ],
  authors: [{ name: "Kabutar Team" }],
  creator: "Kabutar",
  publisher: "Kabutar",
  metadataBase: new URL("https://kabutar.app"), // change later after domain
  openGraph: {
    title: "Kabutar — Random Chat & Make New Friends Instantly",
    description:
      "Meet strangers, chat instantly, and make friends on Kabutar. Real-time, safe, and fast random chat experience.",
    url: "https://kabutar.app",
    siteName: "Kabutar",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Kabutar Random Chat",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kabutar — Random Chat & Make New Friends Instantly",
    description:
      "Meet strangers, chat instantly, and make friends on Kabutar. Safe and fast random chat.",
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
