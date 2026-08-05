import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import AppNavbar from "@/components/AppNavbar";
import { ArrowLeft, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function DocViewer() {
  const { docId } = useParams();
  const navigate = useNavigate();
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Determine the exact filename based on the parameter
    const fetchDoc = async () => {
      try {
        const res = await fetch(`/docs/${docId}.md`);
        if (!res.ok) {
          throw new Error("Document not found");
        }
        const text = await res.text();
        setContent(text);
      } catch (error) {
        setContent("# Error\nDocument could not be loaded. It may have been moved or deleted.");
      } finally {
        setLoading(false);
      }
    };
    fetchDoc();
  }, [docId]);

  return (
    <div className="min-h-screen bg-[#030d18] text-white overflow-x-hidden font-['Space_Grotesk']">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@100..800&family=Space+Grotesk:wght@300..700&display=swap');
        .prose-custom {
          font-family: 'Space Grotesk', sans-serif;
        }
        .prose-custom h1, .prose-custom h2, .prose-custom h3 {
          color: #00f2ff;
          text-shadow: 0 0 10px rgba(0,219,231,0.3);
        }
        .prose-custom a {
          color: #00f2ff;
          text-decoration: underline;
        }
        .prose-custom strong {
          color: #e1fdff;
          font-weight: 700;
        }
        .grid-bg {
          background-image: linear-gradient(rgba(0,219,231,0.03) 1px,transparent 1px), linear-gradient(90deg,rgba(0,219,231,0.03) 1px,transparent 1px);
          background-size: 40px 40px;
        }
      `}</style>

      <div className="fixed inset-0 grid-bg z-0 pointer-events-none" />
      
      <AppNavbar />

      <main className="relative z-10 pt-24 px-4 pb-20 max-w-4xl mx-auto">
        <button 
          onClick={() => navigate('/documentation')}
          className="flex items-center gap-2 text-[#00f2ff] hover:text-white mb-8 transition-colors text-sm font-bold tracking-widest uppercase"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Documentation
        </button>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#0a1628]/90 border border-[#00f2ff]/20 backdrop-blur-md p-8 md:p-12 shadow-[0_0_40px_rgba(0,219,231,0.1)] rounded-xl"
        >
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-[#00f2ff]">
              <Loader2 className="w-8 h-8 animate-spin mb-4" />
              <p className="tracking-widest font-bold">LOADING DOCUMENT...</p>
            </div>
          ) : (
            <div className="prose prose-invert prose-lg prose-custom max-w-none">
              <ReactMarkdown>{content}</ReactMarkdown>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
