import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: ".NET Core, C#, OOPs & SOLID Interview Prep — English + Tanglish",
  description:
    "Master .NET Core, C#, OOPs, SOLID & Design Patterns interviews with dual-language English & Tanglish Q&A, interactive video + audio visualizers, and flashcard mock mode.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="font-sans antialiased min-h-screen">{children}</body>
    </html>
  );
}
