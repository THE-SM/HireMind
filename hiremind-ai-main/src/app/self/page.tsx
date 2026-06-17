"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useResume } from "@/context/ResumeContext";

export default function SelfPage() {
  const router = useRouter();

  // 🔥 CONTEXT
  const {
    setFile,
    setRole,
    setLevel,
    setExperience,
  } = useResume();

  // 🔥 LOCAL STATE (renamed to avoid conflict)
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [roleInput, setRoleInput] = useState("");
  const [levelInput, setLevelInput] = useState("Beginner");
  const [experienceInput, setExperienceInput] = useState("");

  const handleNavigate = (path: string) => {
    if (!selectedFile || !roleInput || !experienceInput) {
      alert("Please fill all fields first");
      return;
    }

    // ✅ SAVE TO CONTEXT
    setFile(selectedFile);
    setRole(roleInput);
    setLevel(levelInput);
    setExperience(experienceInput);

    // 🚀 Navigate AFTER saving
    router.push(path);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center text-white overflow-hidden">

      {/* DARK BASE */}
      <div className="absolute inset-0 bg-[#050816]" />

      {/* GLOW BLOBS */}
      <div className="absolute w-[500px] h-[500px] bg-[#7B2CBF]/40 blur-[140px] top-[-100px] left-[-100px]" />
      <div className="absolute w-[400px] h-[400px] bg-[#FF2E88]/30 blur-[140px] bottom-[-100px] right-[-100px]" />
      <div className="absolute w-[300px] h-[300px] bg-[#2EA8FF]/30 blur-[120px] top-[40%] left-[30%]" />

      {/* GLASS CARD */}
      <div className="
        relative z-10 w-full max-w-xl p-10 rounded-3xl
        bg-white/5 backdrop-blur-2xl
        border border-white/10
        shadow-[0_20px_60px_rgba(0,0,0,0.6)]
      ">

        {/* TITLE */}
        <h1 className="text-4xl font-semibold text-center mb-2">
          Get Started 🚀
        </h1>
        <p className="text-center text-[#B8C1EC] mb-8 text-sm">
          Choose your path and let AI guide you
        </p>

        {/* FILE */}
        <input
          type="file"
          onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
          className="w-full mb-5 text-sm file:mr-4 file:py-2 file:px-4 
          file:rounded-lg file:border-0 file:bg-[#7B2CBF] 
          file:text-white file:cursor-pointer"
        />

        {/* ROLE */}
        <input
          type="text"
          placeholder="Target Role"
          value={roleInput}
          onChange={(e) => setRoleInput(e.target.value)}
          className="w-full mb-4 p-3 rounded-xl bg-white/5 
          border border-white/10 focus:border-[#7B2CBF]
          outline-none transition"
        />

        {/* LEVEL */}
        <select
          value={levelInput}
          onChange={(e) => setLevelInput(e.target.value)}
          className="w-full mb-4 p-3 rounded-xl bg-white/5 
          border border-white/10 focus:border-[#FF2E88]"
        >
          <option className="bg-[#050816]">Beginner</option>
          <option className="bg-[#050816]">Intermediate</option>
          <option className="bg-[#050816]">Advanced</option>
        </select>

        {/* EXPERIENCE */}
        <input
          type="number"
          placeholder="Years of Experience"
          value={experienceInput}
          onChange={(e) => setExperienceInput(e.target.value)}
          className="w-full mb-8 p-3 rounded-xl bg-white/5 
          border border-white/10 focus:border-[#2EA8FF]
          outline-none"
        />

        {/* ACTION BUTTONS */}
        <div className="grid grid-cols-2 gap-4">

          {/* ANALYZE */}
          <button
            onClick={() => handleNavigate("/analyze")}
            className="
              py-3 rounded-xl font-medium text-white
              bg-gradient-to-r from-[#5A1E9C] to-[#7B2CBF]
              hover:scale-105 hover:shadow-lg hover:shadow-[#7B2CBF]/40
              transition
            "
          >
            Analyze Resume
          </button>

          {/* INTERVIEW */}
          <button
            onClick={() => handleNavigate("/interview")}
            className="
              py-3 rounded-xl font-medium text-white
              bg-gradient-to-r from-[#1b6fd8] to-[#2EA8FF]
              hover:scale-105 hover:shadow-lg hover:shadow-[#2EA8FF]/40
              transition
            "
          >
            Mock Interview
          </button>

        </div>

      </div>
    </div>
  );
}