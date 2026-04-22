import { useState, useEffect, useRef } from "react";
import { useArci } from "../ArciProvider";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "../ui/button";
import { getArchitecturalInsights, identifyLandmarkFromImage, ArciResponse } from "../../services/geminiService";
import { 
  History, 
  Map as MapIcon, 
  Scan, 
  Trophy, 
  PlayCircle, 
  Compass, 
  X, 
  Camera, 
  Upload, 
  ChevronRight, 
  Info, 
  Sparkles, 
  BrainCircuit,
  Archive as ArchiveIcon
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import LandmarkExplorer from "../map/LandmarkExplorer";
import BlueprintViewer from "../ar/BlueprintViewer";
import HistoryQuiz from "../quiz/HistoryQuiz";
import ArchitectBot from "../chat/ArchitectBot";
import { Badge } from "../ui/badge";
import { Routes, Route, Link, useLocation, useNavigate } from "react-router-dom";

function Tutorial({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: "Welcome to ArciStory",
      desc: "Step back in time and explore the hidden scientific logistics of the world's most iconic monuments.",
      icon: <History className="w-12 h-12 text-amber-500" />
    },
    {
      title: "Interactive Blueprints",
      desc: "Upload or scan a landmark to see its 3D wireframe. Click on hotspots to reveal structural secrets.",
      icon: <Scan className="w-12 h-12 text-amber-500" />
    },
    {
      title: "Global Landmark Map",
      desc: "Browse our curated list of historical sites and dive into their blueprints without leaving home.",
      icon: <MapIcon className="w-12 h-12 text-amber-500" />
    },
    {
      title: "Earn XP",
      desc: "Test your knowledge with trivia and unlock new architect levels and badges.",
      icon: <Trophy className="w-12 h-12 text-amber-500" />
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="fixed inset-0 z-[100] bg-[#0a0a0a] flex items-center justify-center p-6 text-stone-200"
    >
      <div className="max-w-md w-full text-center space-y-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="space-y-6"
          >
            <div className="flex justify-center">
              <div className="p-6 rounded-2xl bg-stone-900 border border-stone-800 shadow-2xl">
                {steps[step].icon}
              </div>
            </div>
            <h2 className="font-serif text-amber-500 text-4xl font-light tracking-tight">{steps[step].title}</h2>
            <p className="text-stone-400 text-lg leading-relaxed italic">
              "{steps[step].desc}"
            </p>
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-center gap-2">
          {steps.map((_, i) => (
            <div 
              key={`tutorial-step-${i}`} 
              className={`h-1 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-amber-500' : 'w-2 bg-stone-800'}`} 
            />
          ))}
        </div>

        <div className="flex flex-col gap-4">
          {step < steps.length - 1 ? (
            <Button 
              onClick={() => setStep(step + 1)} 
              size="lg" 
              className="w-full bg-amber-600 hover:bg-amber-500 text-black font-bold uppercase tracking-widest"
            >
              Next <ChevronRight className="ml-2 w-4 h-4" />
            </Button>
          ) : (
            <Button 
              onClick={onComplete} 
              size="lg" 
              className="w-full bg-amber-600 hover:bg-amber-500 text-black font-bold uppercase tracking-widest"
            >
              Start Your Journey <PlayCircle className="ml-2 w-4 h-4" />
            </Button>
          )}
          <Button variant="ghost" onClick={onComplete} className="text-stone-500 hover:text-stone-300 hover:bg-transparent">
            Skip Intro
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

function ScanMonuments() {
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const { setActiveLandmark, landmarks } = useArci();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const startScan = async (imgUrl: string) => {
    setIsScanning(true);
    setUploadedImage(imgUrl);
    setProgress(0);

    // Start progress animation
    let p = 0;
    const interval = setInterval(() => {
      p += 1;
      setProgress(Math.min(p, 95)); // Stop at 95% until AI finishes
    }, 40);

    try {
      // Analyze image
      const landmarkId = await identifyLandmarkFromImage(imgUrl);
      
      // Cleanup interval
      clearInterval(interval);
      setProgress(100);

      setTimeout(() => {
        setIsScanning(false);
        const identifiedLandmark = landmarks.find(l => l.id === landmarkId) || landmarks[0];
        setActiveLandmark(identifiedLandmark);
        navigate("/"); // Navigate to main view where blueprint is shown
      }, 500);
    } catch (error) {
      console.error("Scan error:", error);
      clearInterval(interval);
      setProgress(100);
      setIsScanning(false);
      // Fallback
      setActiveLandmark(landmarks[0]);
      navigate("/");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        startScan(result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="py-12 flex flex-col items-center justify-center text-center space-y-8 bg-[#0d0d0d] rounded-3xl border-2 border-dashed border-stone-800 p-12">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleFileUpload}
      />
      {!isScanning ? (
        <>
          <div className="flex -space-x-4 mb-4">
            <div className="w-16 h-16 rounded-2xl bg-stone-900 border border-stone-800 rotate-[-15deg] flex items-center justify-center">
              <Camera className="text-amber-500" />
            </div>
            <div className="w-16 h-16 rounded-2xl bg-amber-600 border border-stone-700 z-10 flex items-center justify-center shadow-2xl">
              <History className="text-black" />
            </div>
            <div className="w-16 h-16 rounded-2xl bg-stone-900 border border-stone-800 rotate-[15deg] flex items-center justify-center">
              <Upload className="text-amber-500" />
            </div>
          </div>
          <div className="max-w-md px-6">
            <h3 className="font-serif text-3xl mb-4 text-amber-500">Structural Uploader</h3>
            <p className="text-stone-400 mb-8 italic">
              Upload a photograph of a historical monument to initiate a scientific structural analysis and generate archival data.
            </p>
            <div className="flex flex-col md:flex-row gap-4 justify-center">
              <button 
                onClick={() => fileInputRef.current?.click()} 
                className="px-8 py-3 bg-amber-600 hover:bg-amber-500 text-black font-bold rounded-lg text-xs uppercase tracking-widest shadow-lg shadow-amber-600/20 transition-all flex items-center gap-2"
              >
                <Camera className="w-4 h-4" />
                Capture / Upload
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-6 flex flex-col items-center">
          <div className="relative w-64 h-64 mx-auto overflow-hidden rounded-2xl border border-amber-900/50">
            {uploadedImage ? (
              <img src={uploadedImage} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-stone-900 animate-pulse" />
            )}
            <motion.div 
              style={{ top: `${progress}%` }}
              className="absolute left-0 w-full h-[2px] bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,1)] z-10"
              initial={{ top: "0%" }}
            />
            <div className="absolute inset-0 flex items-center justify-center flex-col z-20 bg-black/40">
               <span className="text-5xl font-serif text-amber-500">{progress}%</span>
               <span className="text-[10px] uppercase tracking-widest text-stone-200 mt-2 font-bold bg-black/60 px-3 py-1 rounded">Archival Photogrammetry</span>
            </div>
          </div>
          <div className="text-stone-500 text-xs italic flex items-center gap-3">
             <div className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
             Extracting architectural vectors from image layers...
          </div>
        </div>
      )}
    </div>
  );
}

export default function AppContent() {
  const { activeLandmark, setActiveLandmark, progress, landmarks } = useArci();
  const [aiInsight, setAiInsight] = useState<ArciResponse | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (activeLandmark) {
      setLoadingAi(true);
      getArchitecturalInsights(activeLandmark.name).then(res => {
        setAiInsight(res);
        setLoadingAi(false);
      });
    } else {
      setAiInsight(null);
    }
  }, [activeLandmark]);

  const [showTutorial, setShowTutorial] = useState(() => {
    return !localStorage.getItem("arciStory_tutorial_complete");
  });

  const handleTutorialComplete = () => {
    localStorage.setItem("arciStory_tutorial_complete", "true");
    setShowTutorial(false);
  };

  const navLinks = [
    { name: "Atlas", path: "/", icon: <MapIcon className="w-4 h-4" /> },
    { name: "Scanner", path: "/scanner", icon: <Scan className="w-4 h-4" /> },
    { name: "Archive", path: "/archive", icon: <ArchiveIcon className="w-4 h-4" /> },
    { name: "Rewards", path: "/rewards", icon: <Trophy className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-accent/30 bg-[#0a0a0a] text-stone-200">
      <AnimatePresence>
        {showTutorial && <Tutorial onComplete={handleTutorialComplete} />}
      </AnimatePresence>

      <header className="sticky top-0 z-40 w-full border-b border-stone-800 bg-[#0f0f0f]/80 backdrop-blur-md px-8 py-4 h-16 flex items-center">
        <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
          <Link to="/" className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveLandmark(null)}>
            <div className="w-8 h-8 bg-amber-600 rounded-md flex items-center justify-center">
               <span className="font-serif font-bold text-black text-sm">A</span>
            </div>
            <h1 className="font-serif text-2xl tracking-tight font-light text-amber-500">ArciStory</h1>
          </Link>

          <div className="flex items-center gap-6 text-sm uppercase tracking-widest text-stone-400">
             <div className="hidden md:flex items-center gap-8">
                {navLinks.map((link) => (
                  <Link 
                    key={link.path} 
                    to={link.path}
                    className={`flex items-center gap-2 transition-all hover:text-amber-500 ${location.pathname === link.path ? 'text-amber-500 border-b border-amber-500 pb-1' : 'text-stone-400'}`}
                  >
                    {link.name}
                  </Link>
                ))}
             </div>
             
             <div className="flex items-center gap-4 ml-4">
                <div className="w-10 h-10 rounded-full border border-stone-700 bg-stone-900 flex items-center justify-center overflow-hidden">
                   <div className="text-[10px] font-mono text-amber-500">{progress.level}</div>
                </div>
                <Badge variant="outline" className="h-7 border-amber-800 bg-amber-900/30 text-amber-400 flex gap-1 text-[10px]">
                  <Trophy className="w-3 h-3" />
                  <span>{progress.xp} XP</span>
                </Badge>
             </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-6 space-y-12">
        <Routes>
          <Route path="/" element={
            <AnimatePresence mode="wait">
              {activeLandmark ? (
                <motion.div
                  key="ar-view"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  className="space-y-12"
                >
                  <BlueprintViewer landmark={activeLandmark} onBack={() => setActiveLandmark(null)} />
                  
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-8">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="h-[1px] bg-stone-800 flex-1" />
                        <h2 className="font-serif text-3xl text-amber-500 italic">Scientific Archive</h2>
                        <div className="h-[1px] bg-stone-800 flex-1" />
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {activeLandmark.facts.map((fact, i) => (
                          <motion.div 
                            key={`fact-${activeLandmark.id}-${i}`}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="p-6 rounded-2xl bg-[#0d0d0d] border border-stone-800 relative overflow-hidden group hover:border-amber-900/50 transition-all"
                          >
                            <div className="absolute top-0 left-0 w-1 h-full bg-amber-600 opacity-20 group-hover:opacity-100 transition-opacity" />
                            <Info className="w-4 h-4 text-amber-600 mb-3" />
                            <p className="text-sm font-serif italic text-stone-400 leading-relaxed">
                              "{fact}"
                            </p>
                          </motion.div>
                        ))}
                      </div>

                      <AnimatePresence>
                        {aiInsight && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="p-8 rounded-3xl bg-[#0d0d0d] text-stone-200 space-y-6 relative overflow-hidden border border-stone-800"
                          >
                            <div className="absolute top-0 right-0 p-4">
                               <Sparkles className="w-6 h-6 text-amber-500 animate-pulse" />
                            </div>
                            <h3 className="font-serif text-2xl text-amber-500 border-b border-stone-800 pb-2 italic">AI Structural Analysis</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                               <div className="space-y-3">
                                  <div className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
                                    <span className="text-[10px] uppercase font-bold text-stone-500 tracking-widest">Scientific Thesis</span>
                                  </div>
                                  <p className="text-sm font-light italic leading-relaxed text-stone-400">{aiInsight.scientificContext}</p>
                               </div>
                               <div className="space-y-3">
                                  <div className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
                                    <span className="text-[10px] uppercase font-bold text-stone-500 tracking-widest">Logistics & Methods</span>
                                  </div>
                                  <p className="text-sm font-light italic leading-relaxed text-stone-400">{aiInsight.logistics}</p>
                               </div>
                            </div>
                            <div className="pt-4 mt-4 border-t border-stone-800 flex justify-between items-center bg-[#0f0f0f]/50 -mx-8 px-8 -mb-8 py-4">
                              <p className="text-[10px] text-stone-600 italic uppercase tracking-tighter">Archival analysis active • Scientific consensus 98%</p>
                              <Button size="sm" variant="ghost" className="text-amber-500 hover:text-amber-400 hover:bg-transparent uppercase text-[10px] tracking-widest font-bold">Save Research</Button>
                            </div>
                          </motion.div>
                        )}
                        {loadingAi && (
                           <div className="h-48 flex items-center justify-center text-amber-600/50 animate-pulse border-2 border-dashed border-stone-800 rounded-3xl font-serif italic">
                             Summoning architectural intelligence...
                           </div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="space-y-6">
                      <h3 className="font-serif text-2xl flex items-center gap-3 text-amber-500 italic">
                        <BrainCircuit className="w-6 h-6 text-amber-600" />
                        Knowledge Trial
                      </h3>
                      <HistoryQuiz />
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="main-view"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 50 }}
                  className="space-y-12"
                >
                  <div className="text-center max-w-2xl mx-auto space-y-6 py-12">
                      <h2 className="font-serif text-6xl text-stone-100 tracking-tighter leading-none">Unearth Ancient <span className="text-amber-500 italic">Logistics</span></h2>
                      <p className="text-stone-500 italic text-xl leading-relaxed font-light">
                        "Built 70 AD. Digitized 2026. Architectural secrets revealed in real-time."
                      </p>
                  </div>
                  <LandmarkExplorer />

                  <section className="pt-20">
                    <div className="flex items-center gap-6 mb-12">
                      <h2 className="font-serif text-3xl text-stone-200 italic">Recent Expeditions</h2>
                      <div className="flex-1 h-[1px] bg-stone-800 invisible md:visible" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                       {landmarks.slice(0, 3).map((l) => (
                         <div key={`expedition-${l.id}`} className="group relative rounded-3xl overflow-hidden border border-stone-800 hover:border-amber-600/50 transition-all aspect-[4/3] cursor-pointer shadow-2xl" onClick={() => setActiveLandmark(l)}>
                            <img 
                              src={l.imageUrl} 
                              className="w-full h-full object-cover group-hover:scale-105 transition-all duration-1000" 
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                if (!target.src.includes('picsum')) {
                                  target.src = `https://picsum.photos/seed/${l.id}/800/600`;
                                }
                              }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent p-8 flex flex-col justify-end">
                               <h4 className="font-serif text-stone-100 text-2xl mb-1">{l.name}</h4>
                               <span className="text-[10px] text-amber-500 uppercase tracking-[0.2em] font-bold opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 duration-300">Run Structural Scan</span>
                            </div>
                         </div>
                       ))}
                    </div>
                  </section>
                </motion.div>
              )}
            </AnimatePresence>
          } />

          <Route path="/scanner" element={
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-12">
              <ScanMonuments />
            </motion.div>
          } />

          <Route path="/archive" element={
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <h2 className="font-serif text-4xl text-amber-500 italic">Historic Registry</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {landmarks.map((l) => (
                  <div key={`registry-${l.id}`} className="bg-stone-900 border border-stone-800 rounded-2xl overflow-hidden hover:border-amber-600/30 transition-all p-4 group cursor-pointer" onClick={() => { setActiveLandmark(l); navigate("/"); }}>
                    <img src={l.imageUrl} className="w-full h-40 object-cover rounded-xl transition-all" onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      if (!target.src.includes('picsum')) {
                        target.src = `https://picsum.photos/seed/${l.id}/600/400`;
                      }
                    }} />
                    <h3 className="font-serif text-xl mt-4 text-stone-200">{l.name}</h3>
                    <p className="text-stone-500 text-xs mt-2 italic">{l.description}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          } />

          <Route path="/rewards" element={
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-xl mx-auto space-y-12 py-12 text-center">
              <div className="space-y-4">
                <Trophy className="w-16 h-16 text-amber-500 mx-auto" />
                <h2 className="font-serif text-4xl text-stone-100">Architectural Standing</h2>
                <p className="text-stone-500 italic">Level {progress.level} Preservationist</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-stone-900 border border-stone-800 p-6 rounded-2xl">
                  <div className="text-3xl font-serif text-amber-500">{progress.xp}</div>
                  <div className="text-[10px] uppercase font-bold text-stone-500 tracking-widest mt-2">Total XP</div>
                </div>
                <div className="bg-stone-900 border border-stone-800 p-6 rounded-2xl">
                  <div className="text-3xl font-serif text-amber-500">{landmarks.length}</div>
                  <div className="text-[10px] uppercase font-bold text-stone-500 tracking-widest mt-2">Archives Visited</div>
                </div>
              </div>
              <div className="space-y-6">
                <h3 className="font-serif text-2xl text-stone-200 italic">Available Challenges</h3>
                <p className="text-stone-500 text-sm">Visit landmarks in the Atlas to unlock trivia and earn more scientific credits.</p>
                <Button onClick={() => navigate("/")} className="bg-amber-600 hover:bg-amber-500 text-black">Open Atlas</Button>
              </div>
            </motion.div>
          } />
        </Routes>
      </main>

      <footer className="mt-24 border-t border-stone-800 bg-[#0f0f0f] py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <Link to="/" className="flex items-center gap-2">
             <History className="text-amber-500 w-6 h-6" />
             <span className="font-serif text-stone-300 text-xl italic">ArciStory</span>
          </Link>
          <p className="text-stone-500 text-xs font-light italic">
            © 2026 Architectural Logistics Preservation. All proven historical data retrieved via Arci AI.
          </p>
          <div className="flex gap-6">
             <Link to="/archive" className="text-xs text-stone-500 hover:text-stone-300">Archives</Link>
             <Link to="/rewards" className="text-xs text-stone-500 hover:text-stone-300">Rewards</Link>
             <span className="text-xs text-stone-700 cursor-not-allowed">Sharing Registry</span>
          </div>
        </div>
      </footer>

      <ArchitectBot />
    </div>
  );
}
