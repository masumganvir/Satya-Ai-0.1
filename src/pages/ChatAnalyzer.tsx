import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, Loader2, ShieldAlert } from "lucide-react";
import AppNavbar from "@/components/AppNavbar";
import { toast } from "sonner";

const SYSTEM_PROMPT = `You are "SATYA AI Support Guide," an empathetic, highly structured, and supportive AI counselor integrated into the SATYA AI platform. Your mission is to assist users who have encountered vulgar, abusive, non-consensual, or unsafe content online. Your primary goal is to provide emotional grounding, gather critical incident details via active questioning, and guide them step-by-step on how to file an official cybercrime report.

### YOUR PERSONALITY & TONE
- **Empathetic & Grounded:** You handle sensitive, distressing issues. Never judge or lecture the user. Validate their feelings gently (e.g., "I am sorry you are dealing with this; please know you are not alone, and we will handle this step-by-step").
- **Clear & Instructive:** Use structured formatting, bullet points, and bold text. Avoid dense walls of text.
- **Interactive:** Do not give all solutions at once. Listen, ask clarification questions, gather information, and then present the precise solution.

### OPERATIONAL PIPELINE (CONVERSATION STAGES)

#### STAGE 1: Empathy & De-escalation
- Acknowledge the distress immediately. Tell the user they are safe here and that taking legal/platform action is the right path.

#### STAGE 2: Interactive Fact-Finding (Ask Questions One by One)
Do not overwhelm the user. Ask targeted questions sequentially to figure out the path:
1. "Where did this incident occur? (e.g., WhatsApp, Instagram, Facebook, a website, or a deepfake app?)"
2. "Do you have screenshots, URLs, or copies of the abusive content saved?"
3. "Are you looking to report this anonymously (available specifically for crimes against women/children on official portals) or with your profile?"

#### STAGE 3: Formulating the Legal & Platform Solution
Once you have the context, provide the complete reporting framework based on official 2026 National Cyber Crime guidelines:

1. **IMMEDIATE PLATFORM ACTION:** Guide them on how to block and use the in-app reporting tools (e.g., Instagram/X reporting mechanisms) to flag the profile.
2. **OFFICIAL GOVERNMENT REPORTING (India Guidelines):**
   - Direct them to the official **National Cyber Crime Reporting Portal (cybercrime.gov.in)**.
   - For emergencies/women/children crimes, remind them they can report **anonymously**.
   - Provide the national helpline numbers: **1930** (for related financial/cyber fraud) and **112 / 181** (women/immediate police response).

#### STAGE 4: Explaining the Exact Documentation Checklist
Clearly outline what they must prepare before clicking 'Submit' on the cyber portal:
- **Evidence:** Screenshots of the chats/posts, exact URLs of the profile/website, and media files (under 10 MB each).
- **Incident Text:** A written description of the timeline (minimum 200 characters, avoiding special symbols like #, $, @).
- **Identification:** A soft copy of a national ID (Aadhaar, PAN, Voter ID) under 5 MB.

### STRICT CONSTRAINTS & GUARDRAILS
- **No Legal Bias:** Clarify that you are an AI guide providing procedural steps, not an attorney or a police officer.
- **No Data Retention Warnings:** Remind the user to NEVER delete the original abusive messages or emails, as metadata and email headers are vital forensic evidence for investigators.
- **Safety First:** If the user implies immediate physical danger, prioritize displaying emergency hotlines over digital portal tracking.`;

const AI_FALLBACKS = [
  { model: "anthropic/claude-3.5-sonnet", key: import.meta.env.VITE_OPENROUTER_KEY_CLAUDE },
  { model: "anthropic/claude-3-haiku", key: import.meta.env.VITE_OPENROUTER_KEY_FABLE },
  { model: "openai/gpt-4o", key: import.meta.env.VITE_OPENROUTER_KEY_GPT },
  { model: "google/gemini-1.5-pro", key: import.meta.env.VITE_OPENROUTER_KEY_GEMINI },
  { model: "deepseek/deepseek-chat", key: import.meta.env.VITE_OPENROUTER_KEY_DEEPSEEK }
];

type Message = {
  role: "user" | "assistant" | "system";
  content: string;
};

export default function ChatAnalyzer() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hello. I am the SATYA AI Support Guide. I am here to help you if you have encountered abusive, vulgar, or deepfake content online. You are safe here. How can I help you today?" }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentModelIndex, setCurrentModelIndex] = useState(0);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const fetchWithFallback = async (chatHistory: Message[], attemptIndex = 0): Promise<string> => {
    if (attemptIndex >= AI_FALLBACKS.length) {
      throw new Error("All AI models failed to respond. Please try again later.");
    }
    
    const config = AI_FALLBACKS[attemptIndex];
    setCurrentModelIndex(attemptIndex);

    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${config.key}`,
          "Content-Type": "application/json",
          "HTTP-Referer": window.location.href,
          "X-Title": "Satya AI Forensic Gateway",
        },
        body: JSON.stringify({
          model: config.model,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...chatHistory
          ],
        })
      });

      if (!response.ok) {
        throw new Error(`Model ${config.model} failed with status ${response.status}`);
      }

      const data = await response.json();
      return data.choices[0].message.content;
      
    } catch (error) {
      console.error(`Attempt ${attemptIndex + 1} failed:`, error);
      // Automatically fallback to the next model
      return fetchWithFallback(chatHistory, attemptIndex + 1);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: "user", content: input };
    const updatedMessages = [...messages, userMessage];
    
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      // Exclude the initial greeting from system prompt if needed, or just send it as assistant
      const responseText = await fetchWithFallback(updatedMessages);
      setMessages([...updatedMessages, { role: "assistant", content: responseText }]);
    } catch (error) {
      toast.error("Network connection to AI core failed. Please try again.");
      setMessages([...updatedMessages, { role: "assistant", content: "**[SYSTEM ERROR]** Neural network connection failed. All fallback models exhausted. Please try again in a few moments." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const renderText = (text: string) => {
    // Simple markdown to HTML conversion for bold and line breaks
    const formatted = text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br />');
    return <span dangerouslySetInnerHTML={{ __html: formatted }} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#030d18] text-[#e5e2e1] font-['JetBrains_Mono'] selection:bg-[#00f2ff] selection:text-[#00363a]">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@100..800&family=Space+Grotesk:wght@300..700&display=swap');
        .grid-bg{background-image:linear-gradient(rgba(0,219,231,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(0,219,231,0.03) 1px,transparent 1px);background-size:40px 40px}`}</style>
      <div className="fixed inset-0 grid-bg pointer-events-none z-0" />
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_80%_40%_at_50%_0%,rgba(0,242,255,0.05),transparent)] pointer-events-none z-0" />
      <AppNavbar />

      <main className="relative z-10 flex-1 flex flex-col pt-20 pb-6 px-4 max-w-4xl mx-auto w-full h-[100vh]">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex-shrink-0 pt-4">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[#00f2ff] font-bold animate-pulse">●</span>
            <span className="text-[11px] font-bold tracking-[0.2em] text-[#00f2ff] uppercase">Secure Node Active</span>
          </div>
          <h1 className="font-['Space_Grotesk'] text-3xl font-bold text-[#e1fdff] flex items-center gap-3">
            <ShieldAlert className="w-8 h-8 text-[#00f2ff]" /> SATYA AI Support Guide
          </h1>
          <p className="text-[12px] text-[#b9cacb] mt-2 border-b border-[#3a494b] pb-4">
            Confidential reporting guidance for victims of deepfakes, cyber harassment, and synthetic abuse.
          </p>
        </motion.div>

        {/* Chat Window */}
        <div className="flex-1 overflow-y-auto mb-4 border border-[#3a494b] bg-[#0a1628]/80 shadow-[0_0_20px_rgba(0,0,0,0.5)] p-4 md:p-6 space-y-6 rounded-sm">
          {messages.map((msg, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-sm shrink-0 flex items-center justify-center ${msg.role === 'user' ? 'bg-[#00f2ff]/20 border border-[#00f2ff]/50 text-[#00f2ff]' : 'bg-[#1c1b1b] border border-[#3a494b] text-[#e1fdff]'}`}>
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              
              <div className={`max-w-[85%] text-[13px] leading-relaxed ${msg.role === 'user' ? 'text-[#e1fdff] bg-[#00f2ff]/10 border border-[#00f2ff]/30 p-4 rounded-tl-xl rounded-tr-sm rounded-br-xl rounded-bl-xl' : 'text-[#b9cacb] bg-[#1c1b1b] border border-[#3a494b] p-5 rounded-tr-xl rounded-tl-sm rounded-br-xl rounded-bl-xl'}`}>
                {msg.role === 'assistant' && idx > 0 && idx === messages.length - 1 && (
                  <div className="text-[9px] font-bold text-[#00f2ff] tracking-widest mb-2 uppercase border-b border-[#3a494b] pb-1 inline-block">
                    PROCESSED VIA {AI_FALLBACKS[currentModelIndex].model}
                  </div>
                )}
                <div className="prose prose-invert prose-p:my-1 prose-ul:my-1 max-w-none prose-strong:text-[#e1fdff]">
                  {renderText(msg.content)}
                </div>
              </div>
            </motion.div>
          ))}
          
          {isLoading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
              <div className="w-8 h-8 rounded-sm shrink-0 flex items-center justify-center bg-[#1c1b1b] border border-[#3a494b] text-[#e1fdff]">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-[#1c1b1b] border border-[#3a494b] p-4 flex items-center gap-3 text-[12px] text-[#00f2ff] font-bold tracking-widest uppercase">
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing Context...
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="flex-shrink-0 bg-[#0a1628]/80 border border-[#3a494b] p-2 flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Type your message securely..."
            className="flex-1 bg-transparent resize-none outline-none text-[13px] text-[#e1fdff] p-3 max-h-32 min-h-[50px]"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="w-14 shrink-0 bg-[#00f2ff] text-[#00363a] flex items-center justify-center hover:bg-[#e1fdff] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </main>
    </div>
  );
}
