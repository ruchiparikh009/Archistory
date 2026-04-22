import { useState, useRef, useEffect } from "react";
import { useArci } from "../ArciProvider";
import { askArchitectBot } from "../../services/geminiService";
import { ScrollArea } from "../ui/scroll-area";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "../ui/card";
import { motion, AnimatePresence } from "motion/react";
import { Send, Bot, User, Sparkles, MessageCircle } from "lucide-react";

interface Message {
  role: "user" | "bot";
  text: string;
}

export default function ArchitectBot() {
  const { activeLandmark } = useArci();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { role: "bot", text: "Greetings! I am Arci, your architectural guide. How can I help you explore the logistics of history today?" }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", text: userMsg }]);
    setIsLoading(true);

    const botResponse = await askArchitectBot(userMsg, activeLandmark ? `The user is viewing ${activeLandmark.name}` : undefined);
    
    setMessages(prev => [...prev, { role: "bot", text: botResponse }]);
    setIsLoading(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="mb-4"
          >
            <Card className="w-[350px] h-[500px] flex flex-col shadow-2xl border-stone-800 bg-[#0d0d0d]/95 backdrop-blur-sm overflow-hidden">
              <CardHeader className="bg-[#0f0f0f] border-b border-stone-800 p-4">
                <CardTitle className="text-sm font-serif flex items-center gap-2 text-amber-500 italic">
                  <div className="w-8 h-8 rounded-full bg-amber-600 flex items-center justify-center font-serif font-bold text-black border border-stone-700 text-xs">A</div>
                  Archival Assistant
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 overflow-hidden p-0 relative">
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />
                <ScrollArea className="h-full p-4">
                  <div className="flex flex-col gap-6">
                    {messages.map((msg, i) => (
                      <div key={`msg-${i}`} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                        <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed ${
                          msg.role === 'user' 
                          ? 'bg-amber-600 text-black font-medium' 
                          : 'bg-stone-900 border border-stone-800 text-stone-300 italic font-serif'
                        }`}>
                          <p>{msg.text}</p>
                        </div>
                        <span className="text-[9px] uppercase tracking-[0.2em] text-stone-600 mt-1 px-1 font-bold">
                          {msg.role === 'user' ? "Researcher" : "Arci-Bot"}
                        </span>
                      </div>
                    ))}
                    {isLoading && (
                      <div className="flex justify-start">
                        <div className="bg-stone-900 p-4 rounded-2xl text-amber-500/50 italic text-xs font-serif flex items-center gap-2">
                          <Sparkles className="w-3 h-3 animate-spin" /> Cross-referencing archives...
                        </div>
                      </div>
                    )}
                    <div ref={scrollRef} />
                  </div>
                </ScrollArea>
              </CardContent>
              <CardFooter className="p-4 border-t border-stone-800 bg-[#0f0f0f]">
                <form 
                  onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                  className="flex w-full gap-2"
                >
                  <Input 
                    placeholder="Inquire about history..." 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="flex-1 text-xs border-stone-800 bg-stone-950 text-stone-200 focus-visible:ring-amber-500 italic"
                  />
                  <Button size="icon" type="submit" disabled={isLoading} className="bg-amber-600 hover:bg-amber-500 text-black shadow-lg shadow-amber-600/20">
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
              </CardFooter>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <Button 
        size="lg" 
        onClick={() => setIsOpen(!isOpen)}
        className="rounded-full h-14 w-14 shadow-2xl bg-amber-600 hover:bg-amber-500 border-none group"
      >
        <MessageCircle className={`w-6 h-6 text-black transition-transform duration-500 ${isOpen ? 'rotate-90' : 'group-hover:scale-110'}`} />
      </Button>
    </div>
  );
}
