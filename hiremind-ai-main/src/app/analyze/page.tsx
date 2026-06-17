"use client";

import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useResume } from "@/context/ResumeContext";

export default function AnalyzePage() {
  const { file, role, level, experience } = useResume();

  const [score, setScore] = useState<number | null>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const hasRun = useRef(false);

  const handleAnalyze = async () => {
    if (!file || !role) {
      alert("Missing resume or role");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("role", role);
      formData.append("level", level);
      formData.append("experience", experience);

      const res = await axios.post(
        "https://hiremind-ai-backend-cwja.onrender.com/upload",
        formData
      );

      setScore(res.data.ats_score);
      setAnalysis(res.data.analysis);

    } catch (error) {
      console.error(error);
      alert("Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (file && role && !hasRun.current) {
      hasRun.current = true;
      handleAnalyze();
    }
  }, [file, role]);

  return (
    <div className="min-h-screen bg-[#050816] text-white px-6 py-10">
      <div className="max-w-7xl mx-auto">

        {/* HEADER */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-3">
            Resume Analysis 📄
          </h1>

          <p className="text-[#B8C1EC]">
            AI-powered ATS insights & optimization suggestions
          </p>
        </div>

        {/* LOADER */}
        {loading && (
          <div className="text-center py-20">
            <p className="text-xl text-purple-400 animate-pulse">
              🤖 AI is analyzing your resume...
            </p>
          </div>
        )}

        {/* CONTENT */}
        {!loading && score !== null && (
          <div className="space-y-6">

            {/* TOP CARD */}
            <div className="rounded-3xl p-[1px] bg-gradient-to-r from-green-400/20 via-purple-400/20 to-cyan-400/20 hover:scale-[1.015] transition-all duration-300">
              <div className="bg-[#0d1328] rounded-3xl p-8 backdrop-blur-xl">
                <div className="grid md:grid-cols-3 gap-10 items-center">

                  <div>
                    <h2 className="text-zinc-400 mb-3">
                      ATS Score
                    </h2>

                    <p className="text-6xl font-bold bg-gradient-to-r from-green-400 to-cyan-400 bg-clip-text text-transparent">
                      {score}
                      <span className="text-2xl">/100</span>
                    </p>

                    <div className="mt-3 w-1/2 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-green-400 to-cyan-400"
                        style={{ width: `${score}%` }}
                      />
                    </div>

                    <p className="text-sm text-zinc-500 mt-2">
                      Resume Compatibility Score
                    </p>
                  </div>

                  <div>
                    <h2 className="text-zinc-400 mb-3">
                      Target Role
                    </h2>

                    <p className="text-3xl font-semibold text-purple-300">
                      {role}
                    </p>
                  </div>

                  <div>
                    <h2 className="text-zinc-400 mb-3">
                      Experience
                    </h2>

                    <p className="text-3xl font-semibold text-cyan-300">
                      {experience} Years
                    </p>
                  </div>

                </div>
              </div>
            </div>

            {/* BENTO GRID */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

              {/* Strengths */}
              <div className="md:col-span-2 h-[380px] rounded-3xl p-[1px] bg-white/10 hover:scale-[1.015] transition-all duration-300">
                <div className="bg-[#0d1328] border border-green-400/20 rounded-3xl p-6 h-full flex flex-col min-h-0">
                  <h2 className="text-xl font-bold text-green-400 mb-4">
                    Strengths 💪
                  </h2>

                  <div className="flex-1 min-h-0 overflow-y-auto custom-scroll pr-2">
                    <ul className="space-y-3 text-zinc-300">
                      {analysis?.strengths?.map((item: string, i: number) => (
                        <li key={i}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="md:col-span-2 flex flex-col gap-6">

                {/* Weaknesses */}
                <div className="h-[180px] rounded-3xl p-[1px] bg-white/10 hover:scale-[1.015] transition-all duration-300">
                  <div className="bg-[#0d1328] border border-red-400/20 rounded-3xl p-6 h-full flex flex-col min-h-0">
                    <h2 className="text-xl font-bold text-red-400 mb-4">
                      Weaknesses ⚠️
                    </h2>

                    <div className="flex-1 min-h-0 overflow-y-auto custom-scroll pr-2">
                      <ul className="space-y-3 text-zinc-300">
                        {analysis?.weaknesses?.map((item: string, i: number) => (
                          <li key={i}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Missing Keywords */}
                <div className="h-[180px] rounded-3xl p-[1px] bg-white/10 hover:scale-[1.015] transition-all duration-300">
                  <div className="bg-[#0d1328] border border-yellow-400/20 rounded-3xl p-6 h-full flex flex-col min-h-0">
                    <h2 className="text-xl font-bold text-yellow-400 mb-4">
                      Missing Keywords 🔍
                    </h2>

                    <div className="flex-1 min-h-0 overflow-y-auto custom-scroll pr-2">
                      <ul className="space-y-3 text-zinc-300">
                        {analysis?.missing_keywords?.map((item: string, i: number) => (
                          <li key={i}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

              </div>

              {/* Suggestions */}
              <div className="md:col-span-4 h-[220px] rounded-3xl p-[1px] bg-white/10 hover:scale-[1.015] transition-all duration-300">
                <div className="bg-[#0d1328] border border-purple-400/20 rounded-3xl p-6 h-full flex flex-col min-h-0">
                  <h2 className="text-xl font-bold text-purple-400 mb-4">
                    Suggestions 🚀
                  </h2>

                  <div className="flex-1 min-h-0 overflow-y-auto custom-scroll pr-2">
                    <ul className="space-y-3 text-zinc-300">
                      {analysis?.suggestions?.map((item: string, i: number) => (
                        <li key={i}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
} 