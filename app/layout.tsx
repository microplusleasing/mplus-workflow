import type { Metadata } from "next";
import { Inter, Prompt } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({ subsets: ["latin"] });
const prompt = Prompt({
  subsets: ["thai", "latin"],
  variable: "--font-prompt",
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"]
})

export const metadata: Metadata = {
  title: "MPLUS Workflow",
  description: "Microplus. Web workflow operation.",
};

const userLanguage = "thai"

const fontClass = userLanguage === "thai" ? prompt.className : inter.className;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={userLanguage}>
    <body className={fontClass}>
      {children}
      <Toaster />
    </body>
  </html>
  );
}