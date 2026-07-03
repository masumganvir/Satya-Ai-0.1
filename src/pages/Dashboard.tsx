import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import AppNavbar from "@/components/AppNavbar";
import { Shield, ScanSearch, MessageSquareWarning, Archive, FileText, ChevronRight, Zap, Eye, Music, Database } from "lucide-react";

const stats = [
  { value: "6", label: "AI Judges", color: "text-[#ff6b9d]" },
  { value: "99.2%", label: "Accuracy", color: "text-[#00f2ff]" },
  { value: "<3s", label: "Analysis Time", color: "text-[#ffb347]" },
  { value: "24/7", label: "Availability", color: "text-[#7c3aed]" },
];

const capabilities = [
  { icon: Eye, title: "Multi-Spectrum Analysis", desc: "Detects manipulation artifacts invisible to the human eye across visual spectrums.", color: "text-[#ff6b9d]", border: "border-[#ff6b9d]/30", bg: "bg-[#ff6b9d]/5" },
  { icon: Database, title: "Neural Artifact Detection", desc: "Identifies GAN artifacts, face-swap inconsistencies, and AI synthesis patterns.", color: "text-[#7c3aed]", border: "border-[#7c3aed]/30", bg: "bg-[#7c3aed]/5" },
  { icon: FileText, title: "Metadata Forensics", desc: "Analyzes EXIF data, compression artifacts, and file signatures for tampering.", color: "text-[#00f2ff]", border: "border-[#00f2ff]/30", bg: "bg-[#00f2ff]/5" },
  { icon: Music, title: "Audio-Visual Sync", desc: "Detects lip-sync anomalies and audio-visual mismatches in videos.", color: "text-[#ffb347]", border: "border-[#ffb347]/30", bg: "bg-[#ffb347]/5" },
];

const steps = [
  { num: "01", title: "Upload Media", desc: "Upload image or video for analysis" },
  { num: "02", title: "AI Processing", desc: "5 AI judges analyze simultaneously" },
  { num: "03", title: "Deep Analysis", desc: "Multi-layer forensic examination" },
  { num: "04", title: "Get Verdict", desc: "Detailed authenticity report" },
];

export default function Dashboard() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let animId: number;
    const particles: { x: number; y: number; vx: number; vy: number; r: number; a: number }[] = [];
    for (let i = 0; i < 80; i++) {
      particles.push({ x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, r: Math.random() * 1.5 + 0.5, a: Math.random() });
    }
    const draw = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,219,231,${p.a * 0.4})`;
        ctx.fill();
      });
      // Draw connecting lines
      particles.forEach((p, i) => {
        particles.slice(i + 1).forEach(q => {
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(0,219,231,${(1 - d / 120) * 0.08})`;
            ctx.stroke();
          }
        });
      });
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="min-h-screen bg-[#030d18] text-white overflow-x-hidden font-['JetBrains_Mono']">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@100..800&family=Space+Grotesk:wght@300..700&display=swap');
        .glow-cyan { text-shadow: 0 0 20px rgba(0,219,231,0.8), 0 0 40px rgba(0,219,231,0.4); }
        .glow-box-cyan { box-shadow: 0 0 30px rgba(0,219,231,0.2), inset 0 0 30px rgba(0,219,231,0.03); }
        .scanline-anim { animation: scanmove 6s linear infinite; }
        @keyframes scanmove { 0% { top: 0%; } 100% { top: 100%; } }
        .float-anim { animation: float 4s ease-in-out infinite; }
        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
        .pulse-ring { animation: pulseRing 2s ease-out infinite; }
        @keyframes pulseRing { 0% { transform: scale(1); opacity: 0.6; } 100% { transform: scale(1.5); opacity: 0; } }
        .grid-bg {
          background-image: linear-gradient(rgba(0,219,231,0.03) 1px,transparent 1px), linear-gradient(90deg,rgba(0,219,231,0.03) 1px,transparent 1px);
          background-size: 40px 40px;
        }
      `}</style>

      {/* Particle canvas */}
      <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none" />
      <div className="fixed inset-0 grid-bg z-0 pointer-events-none" />
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(0,219,231,0.12),transparent)] z-0 pointer-events-none" />

      <AppNavbar />

      <main className="relative z-10 pt-20">

        {/* ═══ HERO ═══ */}
        <section className="min-h-screen flex flex-col items-center justify-center px-4 relative">

          {/* Scan line */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="scanline-anim absolute left-0 w-full h-px bg-gradient-to-r from-transparent via-[#00f2ff]/40 to-transparent" />
          </div>

          {/* Logo ring */}
          <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1, ease: "easeOut" }} className="relative mb-8 float-anim">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-[#00f2ff]/30" />
              <div className="absolute inset-2 rounded-full border border-[#00f2ff]/20 rotate-45" />
              <div className="pulse-ring absolute inset-0 rounded-full border border-[#00f2ff]/40" />
              <div className="w-20 h-20 rounded-full bg-[#00f2ff]/10 border border-[#00f2ff]/40 glow-box-cyan flex items-center justify-center">
                <Shield className="w-9 h-9 text-[#00f2ff]" />
              </div>
            </div>
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-center">
              <div className="text-[9px] font-bold tracking-[0.3em] text-[#00f2ff]/60">V A S T A V • A I</div>
            </div>
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }}
            className="font-['Space_Grotesk'] text-6xl md:text-8xl font-black tracking-[-0.03em] text-[#00f2ff] glow-cyan text-center mb-3">
            SATYA AI
          </motion.h1>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
            className="text-[11px] font-bold tracking-[0.4em] text-[#00f2ff]/70 text-center mb-6 uppercase">
            Advanced Deepfake Detection
          </motion.p>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
            className="text-[14px] text-[#b9cacb] text-center max-w-xl leading-relaxed mb-8">
            India's most advanced AI-powered forensic system for detecting deepfakes,
            manipulated media, and synthetic content with <span className="text-[#00f2ff] font-bold">military-grade precision</span>.
          </motion.p>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}
            className="flex flex-wrap justify-center gap-4 mb-14 text-[11px] text-[#b9cacb] font-bold">
            {["Multi-Spectrum Analysis", "Neural Detection", "Metadata Forensics", "Audio-Visual Sync"].map(tag => (
              <span key={tag} className="flex items-center gap-1">
                <span className="text-[#00f2ff]">✓</span> {tag}
              </span>
            ))}
          </motion.div>

          {/* Stats strip */}
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-3xl">
            {stats.map((s, i) => (
              <div key={i} className="bg-[#0a1628]/80 border border-[#00f2ff]/15 backdrop-blur-sm p-5 flex flex-col items-center gap-2 hover:border-[#00f2ff]/40 transition-colors">
                <span className={`font-['Space_Grotesk'] text-3xl font-bold ${s.color}`}>{s.value}</span>
                <span className="text-[10px] tracking-[0.15em] text-[#b9cacb] font-bold uppercase">{s.label}</span>
              </div>
            ))}
          </motion.div>
        </section>

        {/* ═══ INVESTIGATION AUTH CARD ═══ */}
        <section className="py-20 px-4 flex flex-col items-center">
          <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            className="text-[12px] text-[#b9cacb] mb-6 tracking-[0.2em] uppercase">
            Initialize your investigation and upload media for analysis
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="relative w-full max-w-lg border border-[#00f2ff]/30 bg-[#030d18]/90 backdrop-blur-xl overflow-hidden glow-box-cyan">

            {/* Corner brackets */}
            <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-[#00f2ff]" />
            <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-[#00f2ff]" />
            <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-[#00f2ff]" />
            <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-[#00f2ff]" />

            <div className="p-10 flex flex-col items-center gap-4 text-center">
              <div className="text-[18px] font-bold tracking-[0.2em] text-[#00f2ff] font-['Space_Grotesk']">V.A.S.T.A.V</div>
              <p className="text-[11px] text-[#b9cacb] tracking-wider">Visual Authentication System for Technical Analysis and Verification</p>
              <p className="text-[12px] text-white font-bold">Initializing investigation protocol. Please identify yourself to continue.</p>

              <div className="w-full flex gap-2 mt-2">
                <input placeholder="Enter Investigator Name" className="flex-1 bg-transparent border border-[#00f2ff]/30 text-[#e1fdff] px-4 py-3 text-[12px] font-bold outline-none focus:border-[#00f2ff] transition-colors placeholder:text-[#3a494b]" />
                <button className="text-[10px] font-bold text-[#00f2ff] border border-[#00f2ff]/30 px-3 hover:bg-[#00f2ff]/10 transition-colors tracking-widest">IDENTIFY</button>
              </div>

              <Link to="/scanner" className="w-full">
                <button className="w-full bg-[#00f2ff]/15 border border-[#00f2ff] text-[#00f2ff] py-3 text-[12px] font-bold tracking-[0.15em] hover:bg-[#00f2ff]/25 transition-all shadow-[0_0_20px_rgba(0,242,255,0.2)] hover:shadow-[0_0_30px_rgba(0,242,255,0.5)]">
                  Proceed to Case ID
                </button>
              </Link>

              <Link to="/scanner" className="w-full">
                <button className="w-full bg-white text-[#030d18] py-3 text-[12px] font-bold tracking-[0.15em] hover:bg-[#e1fdff] transition-colors">
                  Skip Authentication →
                </button>
              </Link>

              <div className="text-[10px] tracking-[0.2em] text-[#3a494b] font-bold mt-2">SYSTEM READY</div>
            </div>
          </motion.div>
        </section>

        {/* ═══ HOW IT WORKS ═══ */}
        <section className="py-20 px-4 max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="font-['Space_Grotesk'] text-4xl font-bold mb-3">
              How It <span className="text-[#00f2ff] glow-cyan">Works</span>
            </motion.h2>
            <p className="text-[13px] text-[#b9cacb]">Our multi-layered AI forensic pipeline ensures the highest accuracy in deepfake detection.</p>
          </div>

          <div className="grid md:grid-cols-4 gap-4">
            {steps.map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="bg-[#0a1628]/80 border border-[#00f2ff]/15 p-6 flex flex-col items-center text-center gap-3 hover:border-[#00f2ff]/40 group transition-colors relative">
                {i < 3 && <div className="hidden md:block absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-px bg-[#00f2ff]/30 z-10" />}
                <div className="text-[10px] font-bold tracking-[0.2em] text-[#00f2ff]/60">STEP #{s.num}</div>
                <div className="w-12 h-12 rounded-full bg-[#00f2ff]/10 border border-[#00f2ff]/30 flex items-center justify-center group-hover:shadow-[0_0_15px_rgba(0,242,255,0.4)] transition-all">
                  <span className="text-[#00f2ff] font-bold text-lg">{parseInt(s.num)}</span>
                </div>
                <h3 className="text-[14px] font-bold text-white">{s.title}</h3>
                <p className="text-[12px] text-[#b9cacb]">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ═══ CORE CAPABILITIES ═══ */}
        <section className="py-20 px-4 max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="font-['Space_Grotesk'] text-4xl font-bold mb-3">
              Core <span className="text-[#00f2ff] glow-cyan">Capabilities</span>
            </motion.h2>
            <p className="text-[13px] text-[#b9cacb]">Powered by cutting-edge AI technology for comprehensive media forensics.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-16">
            {capabilities.map((c, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className={`${c.bg} border ${c.border} p-6 flex gap-4 hover:bg-opacity-10 transition-all group`}>
                <div className={`w-12 h-12 rounded-lg ${c.bg} border ${c.border} flex items-center justify-center shrink-0 group-hover:shadow-[0_0_15px_rgba(0,242,255,0.3)] transition-all`}>
                  <c.icon className={`w-6 h-6 ${c.color}`} />
                </div>
                <div>
                  <h3 className={`text-[15px] font-bold ${c.color} mb-2`}>{c.title}</h3>
                  <p className="text-[12px] text-[#b9cacb] leading-relaxed">{c.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* CTA */}
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="bg-[#0a1628]/80 border border-[#00f2ff]/20 p-12 flex flex-col items-center text-center glow-box-cyan">
            <Shield className="w-10 h-10 text-[#00f2ff] mb-4" />
            <h3 className="font-['Space_Grotesk'] text-3xl font-bold mb-3">
              Protect Against <span className="text-[#00f2ff]">Deepfakes</span>
            </h3>
            <p className="text-[13px] text-[#b9cacb] max-w-md mb-8">
              Don't let manipulated media deceive you. Use Satya AI to verify the authenticity of any image or video.
            </p>
            <Link to="/scanner">
              <button className="flex items-center gap-2 bg-[#00f2ff]/15 border border-[#00f2ff] text-[#00f2ff] px-10 py-4 text-[13px] font-bold tracking-[0.15em] hover:bg-[#00f2ff]/25 transition-all shadow-[0_0_20px_rgba(0,242,255,0.2)] hover:shadow-[0_0_40px_rgba(0,242,255,0.5)]">
                <Zap className="w-4 h-4" /> START ANALYSIS <ChevronRight className="w-4 h-4" />
              </button>
            </Link>
          </motion.div>
        </section>

        {/* ═══ QUICK NAV ═══ */}
        <section className="py-16 px-4 max-w-6xl mx-auto">
          <h2 className="font-['Space_Grotesk'] text-2xl font-bold text-[#e1fdff] mb-8 flex items-center gap-3">
            <span className="text-[#3a494b]">//</span> SYSTEM_MODULES
          </h2>
          <div className="grid md:grid-cols-4 gap-4">
            {[
              { to: "/scanner", icon: ScanSearch, label: "Deepfake Scanner", desc: "Analyze images & videos", color: "text-[#00f2ff]", border: "border-[#00f2ff]/20" },
              { to: "/analyzer", icon: MessageSquareWarning, label: "Chat Analyzer", desc: "Detect chat threats", color: "text-[#ffb4ab]", border: "border-[#ffb4ab]/20" },
              { to: "/vault", icon: Archive, label: "Evidence Vault", desc: "Secure evidence storage", color: "text-[#ecffe3]", border: "border-[#ecffe3]/20" },
              { to: "/complaint", icon: FileText, label: "File Complaint", desc: "Generate legal reports", color: "text-[#ffb347]", border: "border-[#ffb347]/20" },
            ].map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <Link to={m.to} className={`flex flex-col gap-3 p-6 bg-[#0a1628]/80 border ${m.border} hover:bg-[#0a1628] transition-all group block`}>
                  <m.icon className={`w-7 h-7 ${m.color}`} />
                  <div>
                    <div className={`text-[14px] font-bold ${m.color} mb-1`}>{m.label}</div>
                    <div className="text-[11px] text-[#b9cacb]">{m.desc}</div>
                  </div>
                  <ChevronRight className={`w-4 h-4 ${m.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

      </main>
    </div>
  );
}
