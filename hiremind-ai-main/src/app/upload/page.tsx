"use client";

import { useState } from "react";
import axios from "axios";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState("");
  const [score, setScore] = useState<number | null>(null);
  const [analysis, setAnalysis] = useState("");
  const [loading, setLoading] = useState(false);

  const [role, setRole] = useState("");
  const [level, setLevel] = useState("Beginner");
  const [experience, setExperience] = useState("");

  const handleUpload = async () => {
    if (!file) return alert("Select file");
    if (!role) return alert("Enter target role");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("role", role);
    formData.append("level", level);
    formData.append("experience", experience);

    try {
      setLoading(true);

      const res = await axios.post(
        "https://hiremind-ai-backend-cwja.onrender.com/upload",
        formData
      );

      setResult(res.data.text);
      setScore(res.data.ats_score);
      setAnalysis(res.data.analysis);

    } catch (error) {
      console.error(error);
      alert("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-10">
      <div className="max-w-4xl mx-auto">

        <h1 className="text-4xl font-bold mb-6">
          AI Resume Analyzer 🚀
        </h1>

        {/* Upload Box */}
        <div className="bg-white p-6 rounded-2xl shadow mb-6">

          {/* File Upload */}
          <input
            type="file"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="mb-4"
          />

          {/* Role */}
          <input
            type="text"
            placeholder="Target Role (e.g. Backend Developer)"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full p-2 border rounded mb-2"
          />

          {/* Level */}
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="w-full p-2 border rounded mb-2"
          >
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>

          {/* Experience */}
          <input
            type="number"
            placeholder="Years of Experience"
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            className="w-full p-2 border rounded mb-4"
          />

          <button
            onClick={handleUpload}
            className="px-6 py-3 bg-black text-white rounded-xl"
          >
            {loading ? "Analyzing..." : "Analyze Resume"}
          </button>

        </div>

        {/* ATS Score */}
        {score !== null && (
          <div className="bg-green-100 p-6 rounded-2xl shadow mb-6">
            <h2 className="text-xl font-semibold">ATS Score</h2>
            <p className="text-5xl font-bold text-green-700 mt-2">
              {score} / 100
            </p>
          </div>
        )}

        {/* AI Analysis */}
        {analysis && (
          <div className="bg-white p-6 rounded-2xl shadow mb-6">
            <h2 className="text-xl font-semibold mb-3">
              AI Analysis
            </h2>

            <div className="space-y-4 whitespace-pre-line text-gray-700">
              {analysis}
            </div>
          </div>
        )}

        {/* Extracted Text */}
        {result && (
          <div className="bg-gray-100 p-4 rounded-xl">
            <h2 className="font-semibold mb-2">Extracted Resume:</h2>
            <pre className="text-sm whitespace-pre-wrap">
              {result}
            </pre>
          </div>
        )}

      </div>
    </div>
  );
}