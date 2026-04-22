import { useState } from "react";
import { useArci } from "../ArciProvider";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "../ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "../ui/card";
import { Badge } from "../ui/badge";
import { Trophy, Star, CheckCircle, XCircle, BrainCircuit } from "lucide-react";
import { cn } from "@/lib/utils";

export default function HistoryQuiz() {
  const { activeLandmark, addXP, progress } = useArci();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizComplete, setQuizComplete] = useState(false);

  if (!activeLandmark) return null;

  const currentQuestion = activeLandmark.trivia[currentQuestionIndex];

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);
    if (idx === currentQuestion.answer) {
      setScore(prev => prev + 1);
      addXP(currentQuestion.xp);
    }
  };

  const nextQuestion = () => {
    if (currentQuestionIndex + 1 < activeLandmark.trivia.length) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setQuizComplete(true);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setQuizComplete(false);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto border-stone-800 bg-[#0d0d0d] overflow-hidden shadow-2xl">
      <CardHeader className="bg-[#0f0f0f] border-b border-stone-800 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-serif text-lg text-amber-500 italic">Daily Trivia Vault</h2>
          <Badge variant="outline" className="text-[10px] bg-amber-900/30 text-amber-400 px-2 py-0.5 rounded border border-amber-800">
             +{currentQuestion.xp} XP
          </Badge>
        </div>
        <CardTitle className="font-serif text-2xl font-light text-stone-200 tracking-tight italic">
          "{activeLandmark.name}"
        </CardTitle>
      </CardHeader>
      <CardContent className="p-8">
        <AnimatePresence mode="wait">
          {!quizComplete ? (
            <motion.div
              key={currentQuestionIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 bg-stone-800 rounded flex-shrink-0 flex items-center justify-center text-[10px] text-amber-500 border border-stone-700 mt-1">
                  {currentQuestionIndex + 1}
                </div>
                <h3 className="text-sm text-stone-300 leading-relaxed font-light">
                  {currentQuestion.question}
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-3 mt-8">
                {currentQuestion.options.map((option, idx) => {
                  const isCorrect = idx === currentQuestion.answer;
                  const isSelected = idx === selectedOption;
                  
                  return (
                    <button
                      key={`quiz-option-${currentQuestionIndex}-${idx}`}
                      onClick={() => handleSelect(idx)}
                      disabled={isAnswered}
                      className={cn(
                        "w-full text-left p-4 rounded-lg bg-stone-900 border text-xs transition-all flex items-center justify-between group",
                        !isAnswered 
                        ? "border-stone-800 text-stone-400 hover:border-amber-500 hover:text-stone-200"
                        : (isCorrect 
                           ? "border-green-600/50 bg-green-900/20 text-green-400" 
                           : (isSelected ? "border-red-600/50 bg-red-900/20 text-red-400" : "border-stone-800 text-stone-600 opacity-50"))
                      )}
                    >
                      <div className="flex items-center gap-3">
                         <span className="text-[10px] opacity-40 uppercase tracking-widest">{String.fromCharCode(65 + idx)})</span>
                         <span>{option}</span>
                      </div>
                      {isAnswered && isCorrect && <CheckCircle className="w-4 h-4 text-green-500" />}
                      {isAnswered && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-red-500" />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-8 py-10"
            >
              <div className="relative inline-block">
                <div className="absolute inset-0 bg-amber-500 rounded-full blur-2xl opacity-20 animate-pulse"></div>
                <div className="relative w-24 h-24 rounded-full bg-stone-900 border-2 border-amber-600 flex items-center justify-center shadow-inner">
                  <Star className="w-12 h-12 text-amber-500 fill-amber-500" />
                </div>
              </div>
              <div>
                <h3 className="font-serif text-4xl text-amber-500 italic mb-2">Certification Complete</h3>
                <p className="text-stone-500 text-xs uppercase tracking-widest font-bold">Scientific Archive Unlocked</p>
              </div>
              
              <div className="bg-stone-900/50 p-6 rounded-2xl border border-stone-800 inline-block px-12">
                <div className="text-[10px] uppercase tracking-[0.3em] text-stone-600 mb-2 font-bold">Accuracy Record</div>
                <div className="text-4xl font-serif text-stone-200 leading-none">
                  {score} / {activeLandmark.trivia.length}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
      <CardFooter className="bg-[#0f0f0f] border-t border-stone-800 p-6 flex items-center justify-between">
        {!quizComplete ? (
          <>
            <div className="text-[10px] text-stone-500 uppercase tracking-widest font-bold">
              Archival Progress: {currentQuestionIndex + 1} / {activeLandmark.trivia.length}
            </div>
            <Button 
              onClick={nextQuestion} 
              disabled={!isAnswered}
              className="px-8 bg-amber-600 hover:bg-amber-500 text-black font-bold uppercase tracking-widest text-xs h-10 shadow-lg shadow-amber-600/20"
            >
              {currentQuestionIndex + 1 === activeLandmark.trivia.length ? "Archive Data" : "Advance"}
            </Button>
          </>
        ) : (
          <Button onClick={resetQuiz} variant="ghost" className="w-full text-stone-500 hover:text-stone-300 hover:bg-white/5 uppercase text-[10px] tracking-widest font-bold">
            Retake Architectural Exam
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
