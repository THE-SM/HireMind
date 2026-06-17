"use client";

import { useState, useRef, useEffect } from "react";
import axios from "axios";
import { useResume } from "@/context/ResumeContext";
import { useInterview } from "@/context/InterviewContext";
import { useRouter } from "next/navigation";

type ChatMessage = {
  type: "question" | "answer";
  text: string;
};

export default function InterviewPage() {
  const { file, role, level, experience } = useResume();
  const { setReportData } = useInterview();
  const router = useRouter();

  const [questions, setQuestions] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [allEvaluations, setAllEvaluations] = useState<any[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);

  const videoRef = useRef<HTMLVideoElement>(null);
  const recognitionRef = useRef<any>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const currentQuestionRef = useRef("");
  const currentIndexRef = useRef(0);
  const allEvaluationsRef = useRef<any[]>([]);
  const questionsRef = useRef<string[]>([]);

  const isProcessingRef = useRef(false);
  const hasStarted = useRef(false);
  const isSkippingRef = useRef(false);
  const isInterviewActiveRef = useRef(true);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isListening]);

  const speak = (text: string, callback?: () => void) => {
    if (!isInterviewActiveRef.current) return;

    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.onend = () => {
      if (!isInterviewActiveRef.current) return;
      callback?.();
    };

    speechSynthesis.speak(utterance);
  };

  const startCamera = async () => {
    const mediaStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false,
    });

    setStream(mediaStream);
  };

  const stopCamera = () => {
    stream?.getTracks().forEach((track) => track.stop());

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setStream(null);
  };

  const cleanupInterview = () => {
    speechSynthesis.cancel();
    recognitionRef.current?.stop();
    stopCamera();
  };

  const startListening = () => {
    if (!isInterviewActiveRef.current) return;

    const SpeechRecognition =
      window.SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech Recognition not supported");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;

    let transcriptText = "";
    let silenceTimer: NodeJS.Timeout;
    let maxTimer: NodeJS.Timeout;

    recognition.onstart = () => {
      setIsListening(true);

      maxTimer = setTimeout(() => {
        recognition.stop();
      }, 60000);

      silenceTimer = setTimeout(() => {
        recognition.stop();
      }, 10000);
    };

    recognition.onresult = (event: any) => {
      transcriptText = "";

      for (let i = 0; i < event.results.length; i++) {
        transcriptText += event.results[i][0].transcript;
      }

      clearTimeout(silenceTimer);

      silenceTimer = setTimeout(() => {
        recognition.stop();
      }, 10000);
    };

    recognition.onend = async () => {
      clearTimeout(silenceTimer);
      clearTimeout(maxTimer);

      setIsListening(false);

      if (isSkippingRef.current) {
        isSkippingRef.current = false;
        return;
      }

      const cleaned = transcriptText.trim();
      const finalAnswer = cleaned || "No response / Skipped";

      setChatHistory((prev) => [
        ...prev,
        {
          type: "answer",
          text: finalAnswer,
        },
      ]);

      await sendAnswer(finalAnswer);
    };

    recognition.start();
  };

  const sendAnswer = async (userAnswer: string) => {
    if (isProcessingRef.current) return;

    isProcessingRef.current = true;

    try {
      const res = await axios.post("https://hiremind-ai-backend-cwja.onrender.com/evaluate", {
        question: currentQuestionRef.current,
        answer: userAnswer,
      });

      const evaluation = {
        question: currentQuestionRef.current,
        answer: userAnswer,
        score: res.data.score,
        feedback: res.data.feedback,
      };

      const updatedEvaluations = [...allEvaluationsRef.current, evaluation];

      allEvaluationsRef.current = updatedEvaluations;
      setAllEvaluations(updatedEvaluations);

      speak(res.data.feedback, () => {
        setTimeout(() => {
          nextQuestion(updatedEvaluations);
        }, 700);
      });
    } finally {
      isProcessingRef.current = false;
    }
  };

  const nextQuestion = (latestEvaluations = allEvaluationsRef.current) => {
    if (!isInterviewActiveRef.current) return;

    const nextIndex = currentIndexRef.current + 1;

    if (nextIndex < questionsRef.current.length) {
      currentIndexRef.current = nextIndex;
      setCurrentIndex(nextIndex);

      const nextQ = questionsRef.current[nextIndex];
      currentQuestionRef.current = nextQ;

      setChatHistory((prev) => [
        ...prev,
        {
          type: "question",
          text: nextQ,
        },
      ]);

      speak(nextQ, () => {
        setTimeout(() => {
          startListening();
        }, 700);
      });
    } else {
      finishInterview(latestEvaluations);
    }
  };

  const finishInterview = async (evaluations: any[]) => {
    cleanupInterview();

    if (!evaluations.length) {
      router.push("/");
      return;
    }

    const finalRes = await axios.post("https://hiremind-ai-backend-cwja.onrender.com/final-report", {
      evaluations,
    });

    setReportData({
      evaluations,
      summary: finalRes.data,
    });

    router.push("/report");
  };

  const skipQuestion = async () => {
    if (isProcessingRef.current) return;

    isSkippingRef.current = true;
    recognitionRef.current?.stop();
    setIsListening(false);

    setChatHistory((prev) => [
      ...prev,
      {
        type: "answer",
        text: "Skipped by user",
      },
    ]);

    await sendAnswer("Skipped by user");
  };

  const quitInterview = async () => {
  // Prevent recognition onend from submitting another answer
  isSkippingRef.current = true;

  // Stop speech immediately
  speechSynthesis.cancel();

  // Stop mic recognition
  recognitionRef.current?.stop();

  // Stop camera
  stopCamera();

  // Update UI listening state
  setIsListening(false);

  // Small delay so recognition fully stops before report generation
  setTimeout(async () => {
    await finishInterview(allEvaluationsRef.current);
  }, 300);
};

  const startInterview = async () => {
    isInterviewActiveRef.current = true;
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", file!);
      formData.append("role", role);
      formData.append("level", level);
      formData.append("experience", experience);

      const res = await axios.post("https://hiremind-ai-backend-cwja.onrender.com/interview", formData);

      setQuestions(res.data.questions);
      questionsRef.current = res.data.questions;

      currentIndexRef.current = 0;
      setCurrentIndex(0);

      currentQuestionRef.current = res.data.questions[0];

      setChatHistory([
        {
          type: "question",
          text: res.data.questions[0],
        },
      ]);

      await startCamera();

      speak(res.data.questions[0], () => {
        setTimeout(() => {
          startListening();
        }, 700);
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (file && role && !hasStarted.current) {
      hasStarted.current = true;
      startInterview();
    }

    return () => cleanupInterview();
  }, [file, role]);

  return (
    <div className="min-h-screen bg-[#050816] text-white px-6 py-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">AI Mock Interview 🎤</h1>
          <div className="bg-purple-500/20 px-4 py-2 rounded-full text-sm border border-purple-400/30">
            Question {currentIndex + 1} / {questions.length}
          </div>
        </div>

        {loading ? (
          <div className="h-[80vh] flex justify-center items-center text-xl">
            Preparing Interview...
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2 h-[80vh] bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 overflow-y-auto">
              <div className="space-y-5">
                {chatHistory.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex ${msg.type === "question" ? "justify-start" : "justify-end"}`}
                  >
                    <div
                      className={`max-w-[80%] px-5 py-4 rounded-2xl ${
                        msg.type === "question" ? "bg-purple-500/20" : "bg-cyan-500/20"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}

                {isListening && (
                  <div className="flex justify-end">
                    <div className="bg-cyan-500/10 border border-cyan-400/20 px-4 py-3 rounded-2xl flex items-center gap-2 animate-pulse">
                      <span>🎙️</span>
                      <span>Listening...</span>
                    </div>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white/5 p-4 rounded-3xl border border-white/10">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  className="rounded-2xl w-full h-[280px] object-cover"
                />
              </div>

              <div className="bg-white/5 p-5 rounded-3xl border border-white/10 backdrop-blur-xl shadow-xl space-y-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      isListening ? "bg-green-400 animate-pulse" : "bg-gray-400"
                    }`}
                  />
                  <span>{isListening ? "Listening..." : "Waiting..."}</span>
                </div>

                {isListening && (
                  <div>
                    <p className="text-sm text-purple-200 mb-2">60s Answer Timer</p>
                    <div className="w-full bg-[#1a2238] rounded-full h-2 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-purple-500 to-cyan-400 animate-[shrink_60s_linear_forwards]" />
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={skipQuestion}
                  className="bg-blue-500 hover:bg-blue-600 py-4 rounded-2xl font-semibold"
                >
                  Skip
                </button>
                <button
                  onClick={quitInterview}
                  className="bg-red-500 hover:bg-red-600 py-4 rounded-2xl font-semibold"
                >
                  Quit
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
