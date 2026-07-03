import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Archive, Trash2, Hash, Clock, ShieldCheck, FileText, ScanSearch, MessageSquareWarning, Filter, Download } from "lucide-react";
import AppNavbar from "@/components/AppNavbar";
import { getEvidence, deleteEvidence, type EvidenceRecord } from "@/lib/evidence-store";
import { toast } from "sonner";
import { Link } from "react-router-dom";

const LEVEL_COLORS: Record<string, string> = {
  Low:  "text-emerald-400 border-emerald-500/40 bg-emerald-500/10",
  Medium: "text-yellow-400 border-yellow-500/40 bg-yellow-500/10",
  High: "text-red-400 border-red-500/40 bg-red-500/10",
  Safe: "text-emerald-400 border-emerald-500/40 bg-emerald-500/10",
};

function LevelBadge({ level }: { level: string }) {
  const cls = LEVEL_COLORS[level] ?? "text-[#b9cacb] border-[#3a494b] bg-[#1c1b1b]";
  return (
    <span className={`text-[10px] font-bold tracking-[0.1em] px-2 py-0.5 border ${cls}`}>{level.toUpperCase()}</span>
  );
}

export default function EvidenceVault() {
  const [evidence, setEvidence] = useState<EvidenceRecord[]>(getEvidence);
  const [filter, setFilter] = useState<"all" | "deepfake" | "blackmail" | "harassment">("all");

  const filtered = filter === "all" ? evidence : evidence.filter(e => e.type === filter);

  const handleDelete = (id: string) => {
    deleteEvidence(id);
    setEvidence(getEvidence());
    toast.info("Evidence record removed");
  };

  const stats = {
    total: evidence.length,
    high: evidence.filter(e => e.result.level === "High").length,
    deepfakes: evidence.filter(e => e.type === "deepfake").length,
    threats: evidence.filter(e => e.type !== "deepfake").length,
  };

  return (
    <div className="min-h-screen bg-[#030d18] text-white font-['JetBrains_Mono']">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@100..800&family=Space+Grotesk:wght@300..700&display=swap');
        .grid-bg{background-image:linear-gradient(rgba(0,219,231,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(0,219,231,0.03) 1px,transparent 1px);background-size:40px 40px}`}</style>
      <div className="fixed inset-0 grid-bg pointer-events-none z-0" />
      <AppNavbar />

      <main className="relative z-10 pt-24 pb-16 px-4 max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[#3a494b] font-bold">//</span>
            <span className="text-[11px] font-bold tracking-[0.2em] text-[#b9cacb] uppercase">Secure Evidence Storage</span>
          </div>
          <h1 className="font-['Space_Grotesk'] text-4xl font-bold text-[#e1fdff] flex items-center gap-3">
            <Archive className="w-8 h-8 text-[#ecffe3]" /> Evidence Vault
          </h1>
          <p className="text-[13px] text-[#b9cacb] mt-2">Tamper-proof digital evidence with blockchain-verified integrity hashes</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {[
            { label: "Total Records", value: stats.total, color: "text-[#e1fdff]" },
            { label: "High Risk",     value: stats.high,     color: "text-red-400" },
            { label: "Deepfake Scans",value: stats.deepfakes, color: "text-[#00f2ff]" },
            { label: "Threat Analyses",value: stats.threats, color: "text-[#ffb4ab]" },
          ].map(s => (
            <div key={s.label} className="border border-[#3a494b] bg-[#0a1628]/80 p-4 text-center">
              <div className={`font-['Space_Grotesk'] text-3xl font-bold ${s.color} mb-1`}>{s.value}</div>
              <div className="text-[10px] font-bold tracking-[0.1em] text-[#b9cacb] uppercase">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filter bar */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <Filter className="w-4 h-4 text-[#b9cacb] self-center" />
          {(["all","deepfake","blackmail","harassment"] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`text-[11px] font-bold tracking-[0.1em] px-4 py-2 border transition-all ${filter === f ? "border-[#00f2ff] bg-[#00f2ff]/10 text-[#00f2ff]" : "border-[#3a494b] text-[#b9cacb] hover:border-[#00f2ff]/40"}`}>
              {f.toUpperCase()}
            </button>
          ))}
          <div className="flex items-center gap-1 ml-auto text-[11px] text-[#ecffe3] font-bold border border-[#ecffe3]/20 bg-[#ecffe3]/5 px-3 py-1">
            <ShieldCheck className="w-3 h-3" /> {filtered.length} RECORDS
          </div>
        </div>

        {/* Empty state */}
        {evidence.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="border border-[#3a494b] bg-[#0a1628]/60 p-16 text-center">
            <Archive className="w-14 h-14 text-[#3a494b] mx-auto mb-5" />
            <p className="text-[#b9cacb] text-[14px] mb-6 font-bold">No evidence records stored yet</p>
            <p className="text-[12px] text-[#3a494b] mb-8">Run a deepfake scan or chat analysis to start building your evidence vault</p>
            <div className="flex items-center justify-center gap-4">
              <Link to="/scanner">
                <button className="flex items-center gap-2 border border-[#00f2ff] text-[#00f2ff] px-6 py-3 text-[12px] font-bold hover:bg-[#00f2ff]/10 transition-colors">
                  <ScanSearch className="w-4 h-4" /> Deepfake Scanner
                </button>
              </Link>
              <Link to="/analyzer">
                <button className="flex items-center gap-2 border border-[#ffb4ab] text-[#ffb4ab] px-6 py-3 text-[12px] font-bold hover:bg-[#ffb4ab]/10 transition-colors">
                  <MessageSquareWarning className="w-4 h-4" /> Chat Analyzer
                </button>
              </Link>
            </div>
          </motion.div>
        )}

        {/* Records */}
        {filtered.length > 0 && (
          <div className="space-y-3">
            <AnimatePresence>
              {filtered.map((rec, i) => (
                <motion.div key={rec.id}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ delay: i * 0.04 }}
                  className="border border-[#3a494b] bg-[#0a1628]/80 p-5 hover:border-[#00f2ff]/30 transition-colors group">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-3 flex-wrap">
                        <span className="text-[14px] font-bold text-[#e1fdff] truncate">{rec.fileName}</span>
                        <LevelBadge level={rec.result.level} />
                        <span className="text-[10px] font-bold text-[#b9cacb] border border-[#3a494b] px-2 py-0.5">{rec.result.category.toUpperCase()}</span>
                      </div>
                      <div className="flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-[#b9cacb] mb-3">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(rec.timestamp).toLocaleString()}</span>
                        <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> {rec.type.toUpperCase()}</span>
                        <span className="font-mono text-[#e1fdff] font-bold">Score: {rec.result.score}%</span>
                      </div>
                      {/* Hash */}
                      <div className="flex items-center gap-2 p-2 bg-[#131313] border border-[#3a494b] overflow-hidden">
                        <Hash className="w-3 h-3 text-[#00f2ff] shrink-0" />
                        <span className="text-[10px] font-mono text-[#b9cacb] truncate">{rec.hash}</span>
                        {rec.verified && <ShieldCheck className="w-3 h-3 text-[#ecffe3] shrink-0" />}
                      </div>
                    </div>
                    <button onClick={() => handleDelete(rec.id)}
                      className="text-[#3a494b] hover:text-red-400 transition-colors p-2 opacity-0 group-hover:opacity-100">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Empty filter result */}
        {evidence.length > 0 && filtered.length === 0 && (
          <div className="border border-[#3a494b] p-10 text-center text-[#b9cacb] text-[13px] font-bold">
            No records match the current filter.
          </div>
        )}
      </main>
    </div>
  );
}
