import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import AppNavbar from "@/components/AppNavbar";
import { BookOpen, FileText, Code, Database, Shield, Briefcase, FileCheck, Info } from "lucide-react";

const docs = [
  { title: "Product Requirement Document (PRD)", desc: "Executive summary, market analysis, use cases, and business requirements.", file: "/documentation/01_PRD", icon: FileText, color: "text-[#ff6b9d]", border: "border-[#ff6b9d]/30", bg: "bg-[#ff6b9d]/5" },
  { title: "Technical Documentation", desc: "System architecture, backend/frontend details, database schema, and ML pipeline.", file: "/documentation/02_Technical_Documentation", icon: Database, color: "text-[#00f2ff]", border: "border-[#00f2ff]/30", bg: "bg-[#00f2ff]/5" },
  { title: "Research Paper", desc: "Academic-style writeup of the methodology, datasets, training, and benchmark results.", file: "/documentation/03_Research_Paper", icon: BookOpen, color: "text-[#7c3aed]", border: "border-[#7c3aed]/30", bg: "bg-[#7c3aed]/5" },
  { title: "User Manual", desc: "Guide for end-users interacting with the web dashboard.", file: "/documentation/04_User_Manual", icon: Info, color: "text-[#ffb347]", border: "border-[#ffb347]/30", bg: "bg-[#ffb347]/5" },
  { title: "Developer Documentation", desc: "Instructions for internal developers and API integrators.", file: "/documentation/05_Developer_Documentation", icon: Code, color: "text-[#ecffe3]", border: "border-[#ecffe3]/30", bg: "bg-[#ecffe3]/5" },
  { title: "Business Proposal", desc: "Investment summary, Go-To-Market strategy, and financial projections.", file: "/documentation/06_Business_Proposal", icon: Briefcase, color: "text-[#ffb4ab]", border: "border-[#ffb4ab]/30", bg: "bg-[#ffb4ab]/5" },
  { title: "Project Report", desc: "Formal university/research style project summary.", file: "/documentation/07_Project_Report", icon: FileCheck, color: "text-[#00f2ff]", border: "border-[#00f2ff]/30", bg: "bg-[#00f2ff]/5" },
  { title: "Documentation Index", desc: "Central hub linking all documentation together.", file: "/documentation/index", icon: Shield, color: "text-[#b9cacb]", border: "border-[#b9cacb]/30", bg: "bg-[#b9cacb]/5" },
];

export default function Documentation() {
  return (
    <div className="min-h-screen bg-[#030d18] text-white overflow-x-hidden font-['JetBrains_Mono']">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@100..800&family=Space+Grotesk:wght@300..700&display=swap');
        .glow-cyan { text-shadow: 0 0 20px rgba(0,219,231,0.8), 0 0 40px rgba(0,219,231,0.4); }
        .grid-bg {
          background-image: linear-gradient(rgba(0,219,231,0.03) 1px,transparent 1px), linear-gradient(90deg,rgba(0,219,231,0.03) 1px,transparent 1px);
          background-size: 40px 40px;
        }
      `}</style>

      <div className="fixed inset-0 grid-bg z-0 pointer-events-none" />
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(0,219,231,0.12),transparent)] z-0 pointer-events-none" />

      <AppNavbar />

      <main className="relative z-10 pt-24 px-4 pb-20 max-w-6xl mx-auto">
        <div className="mb-12">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="font-['Space_Grotesk'] text-4xl md:text-5xl font-bold mb-3 glow-cyan text-[#00f2ff]">
            SYSTEM_DOCUMENTATION
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-[13px] text-[#b9cacb] max-w-2xl tracking-wide">
            Access the complete repository of technical, business, and operational documentation for the Satya AI forensic platform.
          </motion.p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {docs.map((doc, i) => (
            <Link 
              to={doc.file} 
              key={i} 
              className="block"
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ delay: i * 0.05 }}
                className={`flex flex-col gap-4 p-6 bg-[#0a1628]/80 border ${doc.border} hover:bg-[#0a1628] transition-all group relative overflow-hidden h-full`}
              >
                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-current to-transparent opacity-5 rounded-bl-full ${doc.color}`} />
                <div className={`w-12 h-12 rounded-lg ${doc.bg} border ${doc.border} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                  <doc.icon className={`w-6 h-6 ${doc.color}`} />
                </div>
                <div>
                  <h3 className={`text-[15px] font-bold ${doc.color} mb-2 group-hover:underline`}>{doc.title}</h3>
                  <p className="text-[12px] text-[#b9cacb] leading-relaxed">{doc.desc}</p>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
