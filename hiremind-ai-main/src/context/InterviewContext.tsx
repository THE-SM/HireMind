"use client";

import { createContext, useContext, useState } from "react";

const InterviewContext = createContext<any>(null);

export const InterviewProvider = ({ children }: any) => {
  const [reportData, setReportData] = useState<any>(null);

  return (
    <InterviewContext.Provider value={{ reportData, setReportData }}>
      {children}
    </InterviewContext.Provider>
  );
};

export const useInterview = () => useContext(InterviewContext);