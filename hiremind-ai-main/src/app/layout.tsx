import type { Metadata } from "next";
import { Poppins, Geist_Mono } from "next/font/google";
import { ResumeProvider } from "@/context/ResumeContext";
import { InterviewProvider } from "@/context/InterviewContext";
import { ReactNode } from "react";
import "./globals.css";

// 🔥 MAIN FONT
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
});

// OPTIONAL
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HireMind AI",
  description: "AI Resume Analyzer & Interview System",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${poppins.variable} ${geistMono.variable} antialiased bg-[#0B0F3B] text-white`}
      >
        <ResumeProvider>
          <InterviewProvider>
            {children}
          </InterviewProvider>
        </ResumeProvider>
      </body>
    </html>
  );
}