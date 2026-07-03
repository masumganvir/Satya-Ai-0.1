import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { FileText, Download, ExternalLink, Shield, User, Mail, Phone, Building2, AlertCircle } from "lucide-react";
import AppNavbar from "@/components/AppNavbar";
import { getEvidence } from "@/lib/evidence-store";
import { toast } from "sonner";
import jsPDF from "jspdf";

interface FormData {
  name: string;
  email: string;
  phone: string;
  organization: string;
  incidentType: string;
  description: string;
  consent: boolean;
}

const INCIDENT_TYPES = [
  "Deepfake Abuse", "Online Harassment", "Blackmail / Extortion",
  "Revenge Porn", "Identity Theft", "Cyberstalking", "Other Cybercrime",
];

export default function ComplaintGenerator() {
  const evidence = useMemo(() => getEvidence(), []);
  const [form, setForm] = useState<FormData>({
    name: "", email: "", phone: "", organization: "",
    incidentType: "Deepfake Abuse", description: "", consent: false,
  });

  const set = (k: keyof FormData, v: string | boolean) => setForm(p => ({ ...p, [k]: v }));

  const generatePDF = () => {
    if (!form.name || !form.description) { toast.error("Full name and description are required"); return; }
    if (!form.consent) { toast.error("Please provide consent to proceed"); return; }

    const doc = new jsPDF();
    const W = doc.internal.pageSize.getWidth();
    const gray = (v: number) => doc.setTextColor(v, v, v);

    // ── PAGE 1: HEADER ──
    doc.setFillColor(3, 13, 24);
    doc.rect(0, 0, W, 50, "F");
    doc.setTextColor(0, 219, 231);
    doc.setFontSize(22); doc.setFont("helvetica", "bold");
    doc.text("SATYA AI — CYBERCRIME COMPLAINT", W / 2, 20, { align: "center" });
    doc.setFontSize(10); doc.setFont("helvetica", "normal");
    doc.setTextColor(185, 202, 203);
    doc.text("Digital Evidence Report — Satya AI Protection System", W / 2, 30, { align: "center" });
    doc.text(`Generated: ${new Date().toLocaleString()}`, W / 2, 38, { align: "center" });

    // Divider
    doc.setDrawColor(0, 219, 231); doc.setLineWidth(0.5);
    doc.line(15, 54, W - 15, 54);

    // Complainant info
    let y = 65;
    const field = (label: string, value: string) => {
      if (!value) return;
      doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(100, 120, 130);
      doc.text(label.toUpperCase(), 15, y);
      doc.setFont("helvetica", "normal"); doc.setFontSize(11); doc.setTextColor(30, 30, 30);
      const lines = doc.splitTextToSize(value, W - 35);
      doc.text(lines, 15, y + 6);
      y += 6 + lines.length * 6 + 4;
    };

    doc.setFontSize(13); doc.setFont("helvetica", "bold"); doc.setTextColor(0, 100, 120);
    doc.text("COMPLAINANT INFORMATION", 15, y); y += 10;

    field("Full Name", form.name);
    field("Email Address", form.email);
    field("Phone Number", form.phone);
    field("Organization", form.organization);
    field("Incident Type", form.incidentType);
    field("Incident Date Filed", new Date().toLocaleDateString());

    y += 4;
    doc.setFontSize(13); doc.setFont("helvetica", "bold"); doc.setTextColor(0, 100, 120);
    doc.text("INCIDENT DESCRIPTION", 15, y); y += 10;
    field("", form.description);

    // Evidence Section
    if (evidence.length > 0) {
      y += 4;
      doc.setFontSize(13); doc.setFont("helvetica", "bold"); doc.setTextColor(0, 100, 120);
      doc.text("ATTACHED DIGITAL EVIDENCE", 15, y); y += 10;

      evidence.slice(0, 5).forEach((ev, i) => {
        if (y > 250) { doc.addPage(); y = 20; }
        doc.setFillColor(240, 248, 250);
        doc.rect(13, y - 4, W - 26, 28, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(0, 80, 100);
        doc.text(`Evidence #${i + 1}`, 18, y + 2);
        doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(60, 60, 60);
        doc.text(`File: ${ev.fileName}`, 18, y + 9);
        doc.text(`Category: ${ev.result.category} | Risk Level: ${ev.result.level} | Score: ${ev.result.score}%`, 18, y + 15);
        doc.setFont("courier", "normal"); doc.setFontSize(8); doc.setTextColor(100, 100, 100);
        doc.text(`Hash: ${ev.hash}`, 18, y + 21);
        y += 34;
      });
    }

    // PAGE 2: Disclaimer
    doc.addPage();
    doc.setFillColor(3, 13, 24);
    doc.rect(0, 0, W, 30, "F");
    doc.setTextColor(0, 219, 231); doc.setFontSize(16); doc.setFont("helvetica", "bold");
    doc.text("LEGAL DISCLAIMER & DECLARATION", W / 2, 20, { align: "center" });

    y = 45;
    const para = (text: string) => {
      doc.setFont("helvetica", "normal"); doc.setFontSize(10); gray(50);
      const lines = doc.splitTextToSize(text, W - 30);
      doc.text(lines, 15, y);
      y += lines.length * 6 + 8;
    };

    gray(20); doc.setFont("helvetica", "bold"); doc.setFontSize(12);
    doc.text("Declaration by Complainant", 15, y); y += 10;
    para(`I, ${form.name}, hereby declare that the information provided in this complaint is true and correct to the best of my knowledge and belief. I understand that filing a false complaint is an offence under applicable law.`);

    gray(20); doc.setFont("helvetica", "bold"); doc.setFontSize(12);
    doc.text("AI Detection Disclaimer", 15, y); y += 10;
    para("The AI detection results included in this report are probability-based and may contain false positives or false negatives. Satya AI does not claim 100% accuracy. The terms 'Likely Real', 'Likely Fake', 'Suspicious', and 'Inconclusive' indicate probability ranges, not absolute certainty.");
    para("For legal proceedings, law enforcement, or forensic purposes, human expert review by a certified digital forensics professional is strongly recommended.");

    gray(20); doc.setFont("helvetica", "bold"); doc.setFontSize(12);
    doc.text("Privacy & Data Protection", 15, y); y += 10;
    para("All evidence submitted through Satya AI is processed securely. Evidence hashes are computed locally and stored for integrity verification only. Satya AI does not share personal data with third parties without explicit consent.");

    // Footer
    doc.setFillColor(3, 13, 24);
    doc.rect(0, 270, W, 30, "F");
    doc.setTextColor(185, 202, 203); doc.setFontSize(8); doc.setFont("helvetica", "normal");
    doc.text("Satya AI — Digital Protection Against Deepfake & Cyber Abuse | Report to: cybercrime.gov.in", W / 2, 283, { align: "center" });
    doc.text(`Case Reference: AISH-${Date.now().toString(36).toUpperCase()}`, W / 2, 289, { align: "center" });

    doc.save(`AI_Shield_Complaint_${form.name.replace(/\s+/g, "_")}.pdf`);
    toast.success("Complaint PDF downloaded successfully");
  };

  const InputField = ({ label, icon: Icon, field, type = "text", placeholder }: {
    label: string; icon: typeof User; field: keyof FormData; type?: string; placeholder: string;
  }) => (
    <div>
      <label className="text-[11px] font-bold tracking-[0.15em] text-[#b9cacb] uppercase mb-2 flex items-center gap-2">
        <Icon className="w-3 h-3 text-[#00f2ff]" /> {label}
      </label>
      <input
        type={type}
        value={form[field] as string}
        onChange={e => set(field, e.target.value)}
        placeholder={placeholder}
        className="w-full bg-[#0e0e0e] border border-[#3a494b] text-[#e1fdff] px-4 py-3 text-[13px] font-bold outline-none focus:border-[#00f2ff] transition-colors placeholder:text-[#3a494b] placeholder:font-normal"
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#030d18] text-white font-['JetBrains_Mono']">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@100..800&family=Space+Grotesk:wght@300..700&display=swap');
        .grid-bg{background-image:linear-gradient(rgba(0,219,231,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(0,219,231,0.03) 1px,transparent 1px);background-size:40px 40px}`}</style>
      <div className="fixed inset-0 grid-bg pointer-events-none z-0" />
      <AppNavbar />

      <main className="relative z-10 pt-24 pb-16 px-4 max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[#3a494b] font-bold">//</span>
            <span className="text-[11px] font-bold tracking-[0.2em] text-[#b9cacb] uppercase">Legal Documentation</span>
          </div>
          <h1 className="font-['Space_Grotesk'] text-4xl font-bold text-[#e1fdff] flex items-center gap-3">
            <FileText className="w-8 h-8 text-[#ffb347]" /> Complaint Generator
          </h1>
          <p className="text-[13px] text-[#b9cacb] mt-2">Generate a formatted cybercrime complaint PDF with all digital evidence attached</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="space-y-5">
          <div className="border border-[#3a494b] bg-[#0a1628]/80 p-6 space-y-5">
            <div className="text-[11px] font-bold tracking-[0.2em] text-[#b9cacb] uppercase pb-3 border-b border-[#3a494b]">
              COMPLAINANT INFORMATION
            </div>
            <div className="grid md:grid-cols-2 gap-5">
              <InputField label="Full Name *" icon={User} field="name" placeholder="Your legal full name" />
              <InputField label="Email Address" icon={Mail} field="email" type="email" placeholder="your@email.com" />
              <InputField label="Phone Number" icon={Phone} field="phone" placeholder="+91 XXXXX XXXXX" />
              <InputField label="Organization" icon={Building2} field="organization" placeholder="Company / Institution" />
            </div>
          </div>

          <div className="border border-[#3a494b] bg-[#0a1628]/80 p-6 space-y-5">
            <div className="text-[11px] font-bold tracking-[0.2em] text-[#b9cacb] uppercase pb-3 border-b border-[#3a494b]">
              INCIDENT DETAILS
            </div>
            <div>
              <label className="text-[11px] font-bold tracking-[0.15em] text-[#b9cacb] uppercase mb-2 flex items-center gap-2">
                <Shield className="w-3 h-3 text-[#00f2ff]" /> Incident Type
              </label>
              <select value={form.incidentType} onChange={e => set("incidentType", e.target.value)}
                className="w-full bg-[#0e0e0e] border border-[#3a494b] text-[#e1fdff] px-4 py-3 text-[13px] font-bold outline-none focus:border-[#00f2ff] transition-colors">
                {INCIDENT_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold tracking-[0.15em] text-[#b9cacb] uppercase mb-2 flex items-center gap-2">
                <FileText className="w-3 h-3 text-[#00f2ff]" /> Description *
              </label>
              <textarea value={form.description} onChange={e => set("description", e.target.value)}
                placeholder="Describe the incident in detail — include dates, platform, nature of abuse..."
                className="w-full bg-[#0e0e0e] border border-[#3a494b] text-[#e1fdff] px-4 py-3 text-[13px] min-h-[130px] resize-none outline-none focus:border-[#00f2ff] transition-colors placeholder:text-[#3a494b] placeholder:font-normal" />
            </div>
          </div>

          {evidence.length > 0 && (
            <div className="border border-[#ecffe3]/30 bg-[#ecffe3]/5 p-4 flex items-center gap-3">
              <Shield className="w-5 h-5 text-[#ecffe3] shrink-0" />
              <div>
                <div className="text-[12px] font-bold text-[#ecffe3]">{evidence.length} evidence record(s) will be automatically attached</div>
                <div className="text-[11px] text-[#b9cacb]">All records from your Evidence Vault with blockchain-verified hashes</div>
              </div>
            </div>
          )}

          {/* Consent */}
          <label className="flex items-start gap-3 cursor-pointer">
            <input type="checkbox" checked={form.consent} onChange={e => set("consent", e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#00f2ff]" />
            <span className="text-[12px] text-[#b9cacb] leading-relaxed">
              I consent to generating this complaint document. I declare that the information provided is accurate to the best of my knowledge.
              <span className="text-[#00f2ff] font-bold"> * Required</span>
            </span>
          </label>

          <div className="border border-yellow-500/30 bg-yellow-500/5 p-4 flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
            <p className="text-[11px] text-[#b9cacb]">
              AI detection results are probability-based. For legal proceedings, human forensic expert review is recommended. File this complaint at <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="text-[#00f2ff] underline">cybercrime.gov.in</a>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button onClick={generatePDF}
              className="flex-1 flex items-center justify-center gap-2 bg-[#e1fdff] text-[#00363a] py-4 text-[13px] font-bold tracking-[0.1em] hover:bg-[#00dbe7] transition-all shadow-[0_0_20px_rgba(0,219,231,0.3)]">
              <Download className="w-4 h-4" /> DOWNLOAD COMPLAINT PDF
            </button>
            <button onClick={() => window.open("https://cybercrime.gov.in", "_blank")}
              className="flex-1 flex items-center justify-center gap-2 border border-[#3a494b] text-[#b9cacb] py-4 text-[13px] font-bold tracking-[0.1em] hover:bg-[#1c1b1b] hover:text-[#e1fdff] transition-all">
              <ExternalLink className="w-4 h-4" /> REPORT TO CYBERCRIME.GOV.IN
            </button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
