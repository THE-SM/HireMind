"use client";

import { useState, useEffect } from "react";
import { Eye } from "lucide-react";

export default function OrganizationPage() {
  const [candidates, setCandidates] = useState<any[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedResume, setSelectedResume] = useState<any>(null);

  const [jobDetails, setJobDetails] = useState({
    role: "",
    technologies: "",
    experience: "",
  });

  // ESC CLOSE
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedResume(null);
    };
    window.addEventListener("keydown", handleEsc);
    return () =>
      window.removeEventListener("keydown", handleEsc);
  }, []);

  // UPLOAD + AI
  const handleBulkUpload = async () => {
    if (!files.length) return;

    setLoading(true);

    const results = await Promise.all(
      files.map(async (file) => {
        const formData = new FormData();

        formData.append("file", file);
        formData.append("role", jobDetails.role || "developer");
        formData.append("level", "mid");
        formData.append("experience", jobDetails.experience || "1");
        formData.append("technologies", jobDetails.technologies || "");

        try {
          const res = await fetch("https://hiremind-ai-backend-cwja.onrender.com/upload", {
            method: "POST",
            body: formData,
          });

          const data = await res.json();

          return {
            name: file.name,
            score: data.ats_score || 0,
            matchScore: data.match_score || 0,
            matchReason: data.match_reason || "No insight",
            status: (data.match_score || 0) >= 40 ? "shortlisted" : "rejected",
            resumeUrl: URL.createObjectURL(file),
          };
        } catch {
          return null;
        }
      })
    );

    const sorted = results
      .filter(Boolean)
      .sort(
        (a: any, b: any) =>
          b.matchScore + b.score - (a.matchScore + a.score)
      );

    setCandidates(sorted);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#050816] via-[#0a0f1c] to-[#050816] text-white px-6 py-10">

      <div className="max-w-6xl mx-auto space-y-8">

        {/* HEADER */}
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
            Organization Dashboard 🏢
          </h1>
          <p className="text-gray-400">
            Hire smarter with AI
          </p>
        </div>

        {/* JOB FORM */}
        <div className="bg-white/5 backdrop-blur-xl shadow-xl p-5 rounded-2xl border border-white/10">
          <div className="grid md:grid-cols-3 gap-4">

            <input
              placeholder="Role"
              value={jobDetails.role}
              onChange={(e) =>
                setJobDetails({ ...jobDetails, role: e.target.value })
              }
              className="bg-white/5 border border-white/10 p-3 rounded-xl outline-none focus:border-purple-500 transition"
            />

            <input
              placeholder="Technologies (React, Node)"
              value={jobDetails.technologies}
              onChange={(e) =>
                setJobDetails({
                  ...jobDetails,
                  technologies: e.target.value,
                })
              }
              className="bg-white/5 border border-white/10 p-3 rounded-xl outline-none focus:border-purple-500 transition"
            />

            <input
              placeholder="Experience"
              value={jobDetails.experience}
              onChange={(e) =>
                setJobDetails({
                  ...jobDetails,
                  experience: e.target.value,
                })
              }
              className="bg-white/5 border border-white/10 p-3 rounded-xl outline-none focus:border-purple-500 transition"
            />

          </div>
        </div>

        {/* UPLOAD */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-xl">

          <div>
            <p className="text-sm text-gray-400">
              Upload resumes
            </p>
            <p className="text-xs text-gray-500">
              Bulk analyze candidates instantly
            </p>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="file"
              multiple
              onChange={(e) =>
                setFiles(Array.from(e.target.files || []))
              }
              className="text-sm"
            />

            <button
              onClick={handleBulkUpload}
              className="bg-gradient-to-r from-purple-600 to-cyan-500 px-4 py-2 rounded-xl text-sm font-semibold hover:opacity-90 transition"
            >
              {loading ? "Analyzing..." : "Analyze"}
            </button>
          </div>
        </div>

        {/* TABLE */}
        <div className="bg-white/5 backdrop-blur-xl shadow-xl p-6 rounded-2xl border border-white/10">

          <h2 className="text-xl font-semibold mb-4">
            Ranked Candidates
          </h2>

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead>
                <tr className="text-gray-400 border-b border-white/10">
                  <th>Name</th>
                  <th>ATS</th>
                  <th>Match</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {candidates.map((c, i) => (
                  <tr
                    key={i}
                    className={`border-b border-white/5 hover:bg-white/5 transition ${
                      i === 0
                        ? "bg-white/0 border border-white/0 backdrop-blur-xl"
                        : ""
                    }`}
                  >

                    {/* NAME */}
                    <td className="py-3 flex items-center gap-2">
                      {c.name}
                      {i === 0 && (
                        <span className="bg-gradient-to-r from-purple-500 to-cyan-500 text-xs px-2 py-1 rounded-full">
                          🏆 Top
                        </span>
                      )}
                    </td>

                    {/* ATS */}
                    <td className="text-green-400">
                      {c.score}
                    </td>

                    {/* MATCH */}
                    <td className="text-purple-400 font-semibold">
                      {c.matchScore}
                    </td>

                    {/* STATUS */}
                    <td>
                      <span
                        className={`px-3 py-1 rounded-full text-xs ${
                          c.status === "shortlisted"
                            ? "bg-green-500/20 text-green-400"
                            : "bg-red-500/20 text-red-400"
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>

                    {/* ICON */}
                    <td>
                      <button
                        onClick={() => setSelectedResume(c)}
                        className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-300 p-2 rounded-lg hover:scale-110 transition"
                      >
                        <Eye size={18} />
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        </div>

      </div>

      {/* MODAL */}
      {selectedResume && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">

          <div className="w-[90%] h-[90%] bg-[#0a0f1c]/90 backdrop-blur-xl rounded-2xl flex flex-col border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.6)]">

            {/* HEADER */}
            <div className="flex justify-between items-center p-4 border-b border-white/10">
              <h2 className="text-lg font-semibold text-purple-300">
                Resume Preview
              </h2>

              <button
                onClick={() => setSelectedResume(null)}
                className="text-gray-400 hover:text-white text-xl"
              >
                ✕
              </button>
            </div>

            {/* CONTENT */}
            <div className="flex flex-1">

              {/* PDF */}
              <div className="w-2/3">
                <iframe
                  src={selectedResume.resumeUrl}
                  className="w-full h-full"
                />
              </div>

              {/* AI PANEL */}
              <div className="w-1/3 p-5 border-l border-white/10 space-y-5 bg-white/5 backdrop-blur-xl">

                <h3 className="text-purple-300 font-semibold">
                  AI Insights
                </h3>

                <p className="text-sm text-gray-300">
                  {selectedResume.matchReason}
                </p>

                <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                  <p className="text-xs text-gray-400">
                    Match Score
                  </p>
                  <p className="text-purple-400 text-2xl font-bold">
                    {selectedResume.matchScore}
                  </p>
                </div>

                <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                  <p className="text-xs text-gray-400">
                    ATS Score
                  </p>
                  <p className="text-green-400 text-2xl font-bold">
                    {selectedResume.score}
                  </p>
                </div>

              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}