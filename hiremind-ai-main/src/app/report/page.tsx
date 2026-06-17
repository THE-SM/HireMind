"use client";

import { useInterview } from "@/context/InterviewContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export default function ReportPage() {
  const { reportData } = useInterview();
  const router = useRouter();

  useEffect(() => {
    if (!reportData) {
      router.push("/");
    }
  }, [reportData]);

  if (!reportData) return null;

  const { evaluations, summary } = reportData;

  const averageScore =
    evaluations.reduce(
      (acc: number, item: any) => acc + item.score,
      0
    ) / evaluations.length;

  const performanceLevel =
    averageScore >= 8
      ? "Excellent"
      : averageScore >= 6
      ? "Good"
      : "Needs Improvement";

  // ✅ FINAL WORKING PDF FUNCTION
  const downloadPDF = async () => {
    const container = document.createElement("div");

    container.style.position = "fixed";
    container.style.top = "-9999px";
    container.style.left = "-9999px";
    container.style.width = "800px";
    container.style.background = "#000";
    container.style.color = "#fff";
    container.style.padding = "30px";
    container.style.fontFamily = "Arial";

    container.innerHTML = `
      <h1 style="font-size:28px;margin-bottom:20px;">
        HireMind AI Report
      </h1>

      <p><strong>Score:</strong> ${averageScore.toFixed(1)}</p>
      <p><strong>Performance:</strong> ${performanceLevel}</p>

      <h2 style="margin-top:20px;">Summary</h2>
      <p>${summary.overall_summary}</p>

      <h2 style="margin-top:20px;">Strengths</h2>
      <ul>
        ${summary.strengths?.map((s: string) => `<li>• ${s}</li>`).join("")}
      </ul>

      <h2 style="margin-top:20px;">Weaknesses</h2>
      <ul>
        ${summary.weaknesses?.map((w: string) => `<li>• ${w}</li>`).join("")}
      </ul>

      <h2 style="margin-top:20px;">Recommendations</h2>
      <ul>
        ${summary.recommendations?.map((r: string) => `<li>• ${r}</li>`).join("")}
      </ul>
    `;

    document.body.appendChild(container);

    const canvas = await html2canvas(container, {
      backgroundColor: "#000",
      scale: 2,
    });

    document.body.removeChild(container);

    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");

    const imgWidth = 210;
    const imgHeight =
      (canvas.height * imgWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);

    pdf.save("HireMind_Report.pdf");
  };

  return (
    <div className="min-h-screen bg-[#050816] text-white px-6 py-10">

      <div className="max-w-5xl mx-auto space-y-10">

        {/* ACTION BAR */}
        <div className="flex justify-end gap-4">
          <button
            onClick={downloadPDF}
            className="bg-purple-600 hover:bg-purple-700 px-5 py-2 rounded-xl text-sm font-semibold"
          >
            Download
          </button>

          <button
            onClick={() => router.push("/self")}
            className="bg-blue-600 hover:bg-blue-700 px-5 py-2 rounded-xl text-sm font-semibold"
          >
            Retake
          </button>

          <button
            onClick={() => router.push("/")}
            className="bg-red-600 hover:bg-red-700 px-5 py-2 rounded-xl text-sm font-semibold"
          >
            Home
          </button>
        </div>

        {/* HEADER */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-bold">
            Interview Performance 🚀
          </h1>
          <p className="text-gray-400">
            Here's how you performed in your mock interview
          </p>
        </div>

        {/* SCORE CARD */}
        <div className="bg-gradient-to-r from-purple-600/20 to-cyan-500/20 border border-white/10 rounded-3xl p-10 text-center shadow-xl backdrop-blur-xl">
          <p className="text-gray-400 mb-2">
            Overall Score
          </p>

          <h2 className="text-6xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
            {averageScore.toFixed(1)}
            <span className="text-2xl text-gray-400">
              /10
            </span>
          </h2>

          <p className="mt-3 text-lg text-purple-300 font-semibold">
            {performanceLevel}
          </p>
        </div>

        {/* SUMMARY */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl shadow-xl">
          <h2 className="text-xl font-semibold mb-3">
            AI Summary
          </h2>
          <p className="text-gray-300 leading-relaxed">
            {summary.overall_summary}
          </p>
        </div>

        {/* STRENGTHS & WEAKNESSES */}
        <div className="grid md:grid-cols-2 gap-6">

          <div className="bg-green-500/10 backdrop-blur-xl border border-green-500/30 p-6 rounded-2xl shadow-xl hover:border-green-400/40 transition">
            <h2 className="text-lg font-semibold text-green-400 mb-4">
              Strengths 💪
            </h2>
            <ul className="space-y-2 text-gray-300">
              {summary.strengths?.map((item: string, i: number) => (
                <li key={i}>• {item}</li>
              ))}
            </ul>
          </div>

          <div className="bg-red-500/10 backdrop-blur-xl border border-red-500/30 p-6 rounded-2xl shadow-xl hover:border-red-400/40 transition">
            <h2 className="text-lg font-semibold text-red-400 mb-4">
              Weaknesses ⚠️
            </h2>
            <ul className="space-y-2 text-gray-300">
              {summary.weaknesses?.map((item: string, i: number) => (
                <li key={i}>• {item}</li>
              ))}
            </ul>
          </div>

        </div>

        {/* RECOMMENDATIONS */}
        <div className="bg-yellow-500/10 backdrop-blur-xl border border-yellow-500/30 p-6 rounded-2xl shadow-xl">
          <h2 className="text-lg font-semibold text-yellow-400 mb-4">
            Recommendations 🚀
          </h2>
          <ul className="space-y-2 text-gray-300">
            {summary.recommendations?.map((item: string, i: number) => (
              <li key={i}>• {item}</li>
            ))}
          </ul>
        </div>

        {/* QUESTION TIMELINE */}
        <div>
          <h2 className="text-2xl font-bold mb-6">
            Detailed Feedback
          </h2>

          <div className="space-y-6 border-l border-white/10 pl-6">

            {evaluations.map((evalItem: any, index: number) => (
              <div key={index} className="relative">

                <div className="absolute -left-[10px] top-2 w-4 h-4 bg-purple-500 rounded-full shadow-[0_0_10px_#a855f7]" />

                <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl shadow-xl hover:border-purple-500/30 transition">

                  <h3 className="font-semibold mb-2">
                    Q{index + 1}: {evalItem.question}
                  </h3>

                  <p className="text-sm text-gray-300 mb-2">
                    <strong>Answer:</strong> {evalItem.answer}
                  </p>

                  <p className="text-green-400 text-sm mb-1">
                    Score: {evalItem.score}/10
                  </p>

                  <p className="text-blue-300 text-sm mb-1">
                    {evalItem.feedback}
                  </p>

                  <p className="text-yellow-300 text-sm">
                    {evalItem.improvements}
                  </p>

                </div>
              </div>
            ))}

          </div>
        </div>

      </div>
    </div>
  );
}