import { createContext, useContext, ReactNode } from "react";
import { useArciStory, Landmark, UserProgress } from "../hooks/useArciStory";

interface ArciContextType {
  progress: UserProgress;
  activeLandmark: Landmark | null;
  setActiveLandmark: (l: Landmark | null) => void;
  addXP: (amount: number) => void;
  saveFact: (fact: string) => void;
  landmarks: Landmark[];
}

const ArciContext = createContext<ArciContextType | undefined>(undefined);

export function ArciProvider({ children }: { children: ReactNode }) {
  const arci = useArciStory();
  return <ArciContext.Provider value={arci}>{children}</ArciContext.Provider>;
}

export function useArci() {
  const context = useContext(ArciContext);
  if (context === undefined) {
    throw new Error("useArci must be used within an ArciProvider");
  }
  return context;
}
