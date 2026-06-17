"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  const texts = [
    "Crack Interviews with Confidence",
    "Analyze & Boost Your Resume",
    "Hire Smarter with AI",
  ];

  const [displayText, setDisplayText] = useState("");
  const [textIndex, setTextIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = texts[textIndex];
    const speed = isDeleting ? 30 : 60;

    const timeout = setTimeout(() => {
      if (!isDeleting) {
        setDisplayText(current.substring(0, displayText.length + 1));

        if (displayText === current) {
          setTimeout(() => setIsDeleting(true), 1200);
        }
      } else {
        setDisplayText(current.substring(0, displayText.length - 1));

        if (displayText === "") {
          setIsDeleting(false);
          setTextIndex((prev) => (prev + 1) % texts.length);
        }
      }
    }, speed);

    return () => clearTimeout(timeout);
  }, [displayText, isDeleting, textIndex]);

  return (
    <div
      className="min-h-screen bg-cover bg-center text-white relative"
      style={{
        backgroundImage: "url('/34644491_8150248.jpg')",
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-[#0B0F3B]/60" />

      {/* LOGO */}
      <div className="absolute top- left-6 z-20">
        <Image
          src="/logo.png"
          alt="HireMind AI"
          width={180}
          height={50}
          className="object-contain hover:scale-105 transition duration-300"
          priority
        />
      </div>

      {/* MAIN CONTENT */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 min-h-screen">

        {/* HERO TEXT */}
        <h1 className="text-4xl md:text-6xl font-bold leading-tight">
          <span className="bg-gradient-to-r from-[#7B2CBF] via-[#FF2E88] to-[#2EA8FF] bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(123,44,191,0.4)]">
            {displayText}
          </span>
          <span className="animate-pulse text-[#FF2E88]">|</span>
        </h1>

        {/* SUBTEXT */}
        <p className="mt-6 text-[#B8C1EC] max-w-2xl text-lg">
          Practice smarter, improve faster, and get AI-powered insights for interviews and hiring.
        </p>

        {/* BUTTONS */}
        <div className="mt-10 flex gap-6 flex-wrap justify-center">

          {/* FOR SELF */}
          <button
            onClick={() => router.push("/self")} // ✅ FIX
            className="
              px-8 py-3 rounded-lg font-medium text-white
              bg-gradient-to-r from-[#5A1E9C] via-[#7B2CBF] to-[#9D4EDD]
              shadow-md shadow-[#5A1E9C]/30
              hover:shadow-[#7B2CBF]/40
              hover:scale-105
              hover:brightness-110
              transition duration-300
            "
          >
            For Self
          </button>

          {/* FOR ORGANIZATION */}
          <button
            onClick={() => router.push("/organization")}
            className="
              px-8 py-3 rounded-lg font-medium text-white
              bg-gradient-to-r from-[#1b6fd8] via-[#2EA8FF] to-[#7B2CBF]
              shadow-md shadow-[#1b6fd8]/30
              hover:shadow-[#2EA8FF]/40
              hover:scale-105
              hover:brightness-110
              transition duration-300
            "
          >
            For Organization
          </button>

        </div>

        {/* CARDS */}
        <div className="mt-20 grid md:grid-cols-3 gap-6 max-w-5xl w-full">

          <div className="
            p-6 rounded-xl 
            bg-white/5 backdrop-blur-xl
            border border-[#7B2CBF]/40
            shadow-[0_0_20px_rgba(123,44,191,0.2)]
            hover:shadow-[0_0_30px_rgba(123,44,191,0.35)]
            hover:-translate-y-1
            transition duration-300
          ">
            <h3 className="text-lg font-semibold mb-2 text-white">
              AI Mock Interviews
            </h3>
            <p className="text-[#B8C1EC] text-sm">
              Practice real interview questions with voice interaction and instant feedback.
            </p>
          </div>

          <div className="
            p-6 rounded-xl 
            bg-white/5 backdrop-blur-xl
            border border-[#FF2E88]/40
            shadow-[0_0_20px_rgba(255,46,136,0.2)]
            hover:shadow-[0_0_30px_rgba(255,46,136,0.35)]
            hover:-translate-y-1
            transition duration-300
          ">
            <h3 className="text-lg font-semibold mb-2 text-white">
              Resume Analyzer
            </h3>
            <p className="text-[#B8C1EC] text-sm">
              Get ATS score, missing keywords, and AI suggestions instantly.
            </p>
          </div>

          <div className="
            p-6 rounded-xl 
            bg-white/5 backdrop-blur-xl
            border border-[#2EA8FF]/40
            shadow-[0_0_20px_rgba(46,168,255,0.2)]
            hover:shadow-[0_0_30px_rgba(46,168,255,0.35)]
            hover:-translate-y-1
            transition duration-300
          ">
            <h3 className="text-lg font-semibold mb-2 text-white">
              Smart Feedback
            </h3>
            <p className="text-[#B8C1EC] text-sm">
              AI evaluates answers, confidence, and improvement areas.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}