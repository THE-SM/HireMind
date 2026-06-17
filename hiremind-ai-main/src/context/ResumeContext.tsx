"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";

type ResumeContextType = {
  file: File | null;
  role: string;
  level: string;
  experience: string;
  setFile: (file: File | null) => void;
  setRole: (role: string) => void;
  setLevel: (level: string) => void;
  setExperience: (exp: string) => void;
};

const ResumeContext = createContext<ResumeContextType | null>(null);

export function ResumeProvider({ children }: { children: ReactNode }) {
  const [file, setFile] = useState<File | null>(null);
  const [role, setRole] = useState("");
  const [level, setLevel] = useState("Beginner");
  const [experience, setExperience] = useState("");

  const [isLoaded, setIsLoaded] = useState(false); // ✅ prevent hydration issues

  // 🔥 LOAD FROM LOCAL STORAGE
  useEffect(() => {
    const savedRole = localStorage.getItem("role");
    const savedLevel = localStorage.getItem("level");
    const savedExp = localStorage.getItem("experience");

    if (savedRole) setRole(savedRole);
    if (savedLevel) setLevel(savedLevel);
    if (savedExp) setExperience(savedExp);

    setIsLoaded(true);
  }, []);

  // 🔥 SAVE TO LOCAL STORAGE
  useEffect(() => {
    if (!isLoaded) return;

    localStorage.setItem("role", role);
    localStorage.setItem("level", level);
    localStorage.setItem("experience", experience);
  }, [role, level, experience, isLoaded]);

  return (
    <ResumeContext.Provider
      value={{
        file,
        role,
        level,
        experience,
        setFile,
        setRole,
        setLevel,
        setExperience,
      }}
    >
      {children}
    </ResumeContext.Provider>
  );
}

export function useResume() {
  const context = useContext(ResumeContext);
  if (!context) {
    throw new Error("useResume must be used within ResumeProvider");
  }
  return context;
}