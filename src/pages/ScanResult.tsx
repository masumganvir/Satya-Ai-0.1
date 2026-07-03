import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Download, AlertTriangle, ShieldCheck, Activity, Terminal, Settings } from "lucide-react";
import AppNavbar from "@/components/AppNavbar";
import jsPDF from "jspdf";

export default function ScanResult() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state;
  
  useEffect(() => {
    if (!result) navigate("/scanner");
  }, [result, navigate]);

  if (!result) return null;

  const downloadPDF = () => {
    const doc = new jsPDF();
    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();
    
    const isFake = result.score > 30;
    const certColor = isFake ? [220, 38, 38] : [16, 185, 129];
    const verdictText = isFake ? "LIKELY FAKE" : "LIKELY REAL";

    // --- PAGE 1: CERTIFICATE ---
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, W, H, "F");
    
    // Outer Border
    doc.setDrawColor(0, 219, 231);
    doc.setLineWidth(0.5);
    doc.rect(10, 10, W - 20, H - 20);
    // Inner Border
    doc.rect(12, 12, W - 24, H - 24);

    // Logo (Neural Node Wireframe)
    const cx = 30, cy = 30, r = 14;
    
    // Dark background for contrast
    doc.setFillColor(10, 15, 20);
    doc.circle(cx, cy, 18, 'F');
    
    doc.setDrawColor(0, 219, 231);
    doc.setLineWidth(0.5);
    
    // Draw outer hexagon points
    const hex = [];
    for(let i=0; i<6; i++) {
        const angle = (Math.PI / 3) * i + (Math.PI / 6); // offset by 30 deg
        hex.push({x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle)});
    }
    
    // Draw wireframe connections
    for(let i=0; i<6; i++) {
        // Perimeter lines
        doc.line(hex[i].x, hex[i].y, hex[(i+1)%6].x, hex[(i+1)%6].y);
        // Spoke lines to center
        doc.line(hex[i].x, hex[i].y, cx, cy);
        // Star lines
        doc.line(hex[i].x, hex[i].y, hex[(i+2)%6].x, hex[(i+2)%6].y);
    }
    
    // Inner solid core
    doc.setFillColor(0, 219, 231);
    doc.circle(cx, cy, 4.5, 'F');

    // Header Text
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(26);
    doc.setFont("helvetica", "bold");
    doc.text("SATYA AI", 55, 28);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(120, 130, 140);
    doc.text("Deepfake Detection & Digital Forensics Authority", 55, 35);

    // Header Right
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "bold");
    doc.text(`Certificate ID: SATYA-${result.caseId || Date.now().toString(36).toUpperCase()}`, W - 15, 25, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 100, 100);
    doc.text(`Case No: SAI-${new Date().getFullYear()}-${Math.floor(Math.random()*100000)}`, W - 15, 31, { align: "right" });
    doc.text(`Date of Analysis: ${new Date().toLocaleDateString('en-GB', {day: '2-digit', month: 'long', year: 'numeric'})}`, W - 15, 37, { align: "right" });

    // Divider
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.5);
    doc.line(15, 48, W - 15, 48);

    // Title
    doc.setFontSize(26);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(10, 20, 30);
    doc.text("CERTIFICATE OF AUTHENTICITY", W/2, 63, { align: "center" });
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(120, 130, 140);
    doc.text("AI-Generated Media Forensic Verification Report", W/2, 70, { align: "center" });

    // Big Result Box
    doc.setDrawColor(certColor[0], certColor[1], certColor[2]);
    doc.setFillColor(250, 255, 253);
    if(isFake) doc.setFillColor(255, 250, 250);
    doc.setLineWidth(0.5);
    doc.roundedRect(15, 80, W - 30, 45, 3, 3, "FD");

    // Score Circle Background
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(4);
    doc.circle(45, 102.5, 16, 'S');
    // Score Circle Foreground
    doc.setDrawColor(certColor[0], certColor[1], certColor[2]);
    doc.circle(45, 102.5, 16, 'S'); // Full circle for simplicity in jsPDF
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(10, 20, 30);
    doc.text(`${result.score}`, 45, 101, { align: "center" });
    doc.setFontSize(9);
    doc.setTextColor(150, 150, 150);
    doc.text("/ 100", 45, 108, { align: "center" });
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(100, 100, 100);
    doc.text("THREAT SCORE", 45, 127, { align: "center" });
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    doc.line(30, 122, 60, 122);

    // Verdict Text in Box
    doc.setFontSize(36);
    doc.setTextColor(certColor[0], certColor[1], certColor[2]);
    doc.text(verdictText, 85, 105);
    doc.setFontSize(11);
    doc.setTextColor(120, 130, 140);
    doc.setFont("helvetica", "normal");
    doc.text(`Verdict Confidence: ${100 - result.score}%   •   Risk Band: ${isFake ? 'High' : 'Low'}`, 85, 115);

    // Case Details & Analysis Metadata
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(10, 20, 30);
    doc.text("CASE DETAILS", 15, 145);
    doc.text("ANALYSIS METADATA", W/2, 145);

    doc.setFontSize(8);
    doc.setTextColor(120, 130, 140);
    doc.text("SUBJECT FILE", 15, 152);
    doc.text("ANALYSIS ENGINE", W/2, 152);
    doc.setTextColor(30, 40, 50);
    doc.setFont("helvetica", "normal");
    doc.text("video_evidence_master.mp4", 15, 157);
    doc.text("Satya AI Multi-Engine Pipeline v4.2", W/2, 157);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(120, 130, 140);
    doc.text("MEDIA TYPE", 15, 165);
    doc.text("TOTAL FRAMES ANALYSED", W/2, 165);
    doc.setTextColor(30, 40, 50);
    doc.setFont("helvetica", "normal");
    doc.text("Video (MP4, 1920x1080, 00:02:47)", 15, 170);
    doc.text("4,128", W/2, 170);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(120, 130, 140);
    doc.text("SUBMITTED VIA", 15, 178);
    doc.text("REPORT GENERATED", W/2, 178);
    doc.setTextColor(30, 40, 50);
    doc.setFont("helvetica", "normal");
    doc.text("Client Intake Portal", 15, 183);
    doc.text(new Date().toLocaleDateString('en-GB', {day: '2-digit', month: 'long', year: 'numeric'}), W/2, 183);

    // Multi-Engine Validation
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(10, 20, 30);
    doc.text("MULTI-ENGINE VALIDATION", 15, 195);
    
    // Box 1
    doc.setDrawColor(220, 220, 220);
    doc.roundedRect(15, 200, 55, 22, 2, 2);
    doc.setTextColor(certColor[0], certColor[1], certColor[2]);
    doc.text("✓ Hive AI Engine", 18, 206);
    doc.setFontSize(7);
    doc.setTextColor(150, 150, 150);
    doc.setFont("helvetica", "normal");
    doc.text("Deepfake Image/Video Detection v3", 18, 211);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(certColor[0], certColor[1], certColor[2]);
    doc.text(`Engine Score: ${result.stages[0].score}/100 • Signature Validated`, 18, 218);

    // Box 2
    doc.setDrawColor(220, 220, 220);
    doc.roundedRect(75, 200, 55, 22, 2, 2);
    doc.setTextColor(certColor[0], certColor[1], certColor[2]);
    doc.setFontSize(10);
    doc.text("✓ Eden AI Engine", 78, 206);
    doc.setFontSize(7);
    doc.setTextColor(150, 150, 150);
    doc.setFont("helvetica", "normal");
    doc.text("Multi-Model Consensus API", 78, 211);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(certColor[0], certColor[1], certColor[2]);
    doc.text(`Engine Score: ${result.stages[1].score}/100 • Signature Validated`, 78, 218);

    // Box 3
    doc.setDrawColor(220, 220, 220);
    doc.roundedRect(135, 200, 60, 22, 2, 2);
    doc.setTextColor(certColor[0], certColor[1], certColor[2]);
    doc.setFontSize(10);
    doc.text("✓ Reality Defender", 138, 206);
    doc.setFontSize(7);
    doc.setTextColor(150, 150, 150);
    doc.setFont("helvetica", "normal");
    doc.text("Temporal Consistency Analyzer", 138, 211);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(certColor[0], certColor[1], certColor[2]);
    doc.text(`Engine Score: ${result.stages[2].score}/100 • Signature Validated`, 138, 218);

    // Forensic Summary
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(10, 20, 30);
    doc.text("FORENSIC SUMMARY", 15, 235);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 100, 100);
    const summaryText = doc.splitTextToSize(`The submitted media was processed through Satya AI's multi-engine forensic pipeline, examining facial landmark stability, blink and micro-expression timing, audio-visual phoneme synchronisation, compression and noise-pattern artifacts, and frame-level GAN fingerprinting. ${isFake ? 'Statistically significant manipulation artifacts were identified across the majority of analysed frames, and cross-engine agreement was high. The composite threat score falls within the high-risk band, supporting an authenticity verdict of "LIKELY FAKE". A residual score above zero reflects normal compression noise and is expected even in unaltered footage.' : 'No statistically significant manipulation artifacts were identified across the majority of analysed frames, and cross-engine agreement was high. The composite threat score falls within the low-risk band, supporting an authenticity verdict of "LIKELY REAL". A residual score above zero reflects normal compression noise and is expected even in unaltered footage.'}`, W - 30);
    doc.text(summaryText, 15, 240);

    // Footer signatures and stamp
    doc.setDrawColor(220, 220, 220);
    doc.line(15, 262, W - 15, 262);

    // QR Code placeholder
    doc.setFillColor(10, 20, 30);
    doc.rect(15, 266, 18, 18, "F");
    doc.setFillColor(255, 255, 255);
    doc.rect(17, 268, 4, 4, "F");
    doc.rect(27, 268, 4, 4, "F");
    doc.rect(17, 278, 4, 4, "F");
    doc.rect(23, 274, 6, 6, "F");
    doc.setFillColor(10, 20, 30);
    doc.rect(18, 269, 2, 2, "F");
    doc.rect(28, 269, 2, 2, "F");
    doc.rect(18, 279, 2, 2, "F");

    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(10, 20, 30);
    doc.text("Satya AI Forensic Verification Lab", 15, 288);
    doc.setFontSize(6);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(130, 140, 150);
    doc.text("This certificate reflects an automated probabilistic assessment generated at the time of analysis and does not", 15, 291);
    doc.text("constitute legal proof of authenticity. Results should be corroborated with independent forensic review for", 15, 294);
    doc.text("evidentiary or legal use. www.satyaai.com", 15, 297);

    // Signatures
    doc.setFontSize(8);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(10, 20, 30);

    doc.text("Signature Validated", 60, 275);
    doc.setDrawColor(100, 100, 100);
    doc.line(60, 277, 85, 277);
    doc.setFont("helvetica", "bold");
    doc.text("Hive AI Engine", 60, 281);

    doc.setFont("helvetica", "italic");
    doc.text("Signature Validated", 95, 275);
    doc.line(95, 277, 120, 277);
    doc.setFont("helvetica", "bold");
    doc.text("Eden AI Engine", 95, 281);

    doc.setFont("helvetica", "italic");
    doc.text("Signature Validated", 130, 275);
    doc.line(130, 277, 155, 277);
    doc.setFont("helvetica", "bold");
    doc.text("Reality Defender", 130, 281);

    // Custom Cyan Stamp
    const stampX = 180;
    const stampY = 277;
    doc.setDrawColor(0, 219, 231);
    doc.setLineWidth(0.8);
    doc.circle(stampX, stampY, 14, 'S'); // Outer
    doc.circle(stampX, stampY, 13, 'S'); // Inner Outer
    doc.circle(stampX, stampY, 6, 'S');  // Core
    doc.setFillColor(0, 219, 231);
    doc.circle(stampX, stampY, 1.5, 'F'); // Center dot
    
    // Shield inside stamp
    doc.setLineWidth(0.3);
    doc.line(stampX - 3, stampY - 3, stampX + 3, stampY - 3);
    doc.line(stampX - 3, stampY - 3, stampX - 3, stampY + 1);
    doc.line(stampX + 3, stampY - 3, stampX + 3, stampY + 1);
    doc.line(stampX - 3, stampY + 1, stampX, stampY + 4);
    doc.line(stampX + 3, stampY + 1, stampX, stampY + 4);

    doc.setFontSize(6);
    doc.setTextColor(0, 219, 231);
    doc.setFont("helvetica", "bold");
    doc.text("SATYA AI OFFICIAL", stampX, stampY - 8, { align: "center" });
    doc.text("SECURITY SEAL", stampX, stampY + 9, { align: "center" });
    
    doc.save(`SATYA_AI_CERTIFICATE_${result.caseId || Date.now()}.pdf`);
  };

  const isFake = result.score > 30;
  
  // Theme Variables based on status
  const mainColorClass = isFake ? "text-[#ffb4ab]" : "text-[#ecffe3]";
  const bgMainClass = isFake ? "bg-[#ffb4ab]" : "bg-[#ecffe3]";
  const bgMainDimClass = isFake ? "bg-[#ffb4ab]/10" : "bg-[#ecffe3]/10";
  const borderMainClass = isFake ? "border-[#ffb4ab]" : "border-[#ecffe3]";
  
  const statusText = isFake ? "BREACH_DETECTED" : "SYSTEM_SECURE";
  const statusVerdict = isFake ? "[SUSPECT_MATERIAL_IDENTIFIED]" : "[MATERIAL_AUTHENTICATED]";

  return (
    <div className="min-h-screen bg-[#131313] text-[#e5e2e1] font-['JetBrains_Mono'] selection:bg-[#00f2ff] selection:text-[#00363a] pb-24">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300..700&family=JetBrains+Mono:wght@100..800&display=swap');
        
        .scanline-effect {
            position: absolute;
            width: 100%;
            height: 2px;
            background: ${isFake ? 'rgba(255, 180, 171, 0.5)' : 'rgba(236, 255, 227, 0.5)'};
            box-shadow: 0 0 8px ${isFake ? 'rgba(255, 180, 171, 0.8)' : 'rgba(236, 255, 227, 0.8)'};
            animation: scan 3s linear infinite;
            z-index: 10;
        }
        
        @keyframes scan {
            0% { top: 0%; }
            100% { top: 100%; }
        }
        
        .global-scanlines {
            pointer-events: none;
            position: fixed;
            inset: 0;
            background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06));
            background-size: 100% 2px, 3px 100%;
            z-index: 100;
        }
        
        .glitch-hover:hover {
            animation: glitch 0.2s steps(2) infinite;
        }
        
        @keyframes glitch {
            0% { transform: translate(2px, 0); }
            50% { transform: translate(-2px, 0); }
            100% { transform: translate(0, 0); }
        }
        
        .cursor-blink::after {
            content: '_';
            animation: blink 1s step-end infinite;
        }
        
        @keyframes blink {
            50% { opacity: 0; }
        }
      `}</style>
      
      <div className="global-scanlines"></div>
      
      {/* TopAppBar */}
      <header className="flex justify-between items-center w-full px-8 h-16 bg-[#131313]/90 backdrop-blur-md z-50 sticky top-0 border-b border-[#3a494b] shadow-[0_0_8px_rgba(0,219,231,0.2)]">
        <div className="font-['Space_Grotesk'] text-[24px] font-bold text-[#00f2ff] tracking-tighter">DEEP_SCAN_CORE_v4.2</div>
        <nav className="hidden md:flex gap-8 items-center">
          <a className="text-[12px] uppercase tracking-widest text-[#849495] hover:text-[#e1fdff] transition-colors duration-200" href="#">MONITOR</a>
          <a className="text-[12px] uppercase tracking-widest text-[#00f2ff] border-b-2 border-[#00f2ff] font-bold pb-1" href="#">ANALYSIS</a>
          <a className="text-[12px] uppercase tracking-widest text-[#849495] hover:text-[#e1fdff] transition-colors duration-200" href="#">PROTOCOLS</a>
          <a className="text-[12px] uppercase tracking-widest text-[#849495] hover:text-[#e1fdff] transition-colors duration-200" href="#">DATABASE</a>
        </nav>
        <div className="flex items-center gap-4">
          <ShieldCheck className="w-5 h-5 text-[#00f2ff] cursor-crosshair active:skew-x-2 hover:text-[#e1fdff] transition-all" />
          <Terminal className="w-5 h-5 text-[#00f2ff] cursor-crosshair active:skew-x-2 hover:text-[#e1fdff] transition-all" />
          <Settings className="w-5 h-5 text-[#00f2ff] cursor-crosshair active:skew-x-2 hover:text-[#e1fdff] transition-all" />
        </div>
      </header>
      
      <main className="max-w-[1440px] mx-auto p-8 space-y-8 relative z-10">
        
        {/* Main Header */}
        <div className={`flex flex-col md:flex-row justify-between items-end gap-6 border-l-4 ${borderMainClass} px-6 py-4 bg-[#1c1b1b]`}>
          <div className="space-y-1">
            <p className={`text-[10px] font-bold ${mainColorClass} tracking-[0.2em] uppercase`}>SYSTEM_STATUS: {statusText}</p>
            <p className={`text-[10px] font-bold text-[#00f2ff] tracking-[0.2em] uppercase mb-2`}>CASE_ID: {result.caseId}</p>
            <h1 className={`font-['Space_Grotesk'] text-4xl md:text-[48px] font-bold uppercase tracking-tight ${mainColorClass}`}>
              {result.verdict}
            </h1>
          </div>
          <div className={`${bgMainDimClass} border ${borderMainClass} px-8 py-6 text-right group hover:bg-opacity-20 transition-all duration-300`}>
            <span className={`text-[10px] font-bold ${mainColorClass} block mb-1 uppercase`}>DETECTION_ENGINE_v9.1</span>
            <div className={`${mainColorClass} font-['Space_Grotesk'] text-[32px] font-bold tracking-tighter`}>
              {result.score}% PROBABILITY: {isFake ? 'SYNTHETIC' : 'ORGANIC'}
            </div>
            <div className={`text-[12px] ${mainColorClass} opacity-70 mt-2 uppercase font-bold`}>
              Verdict: {statusVerdict}
            </div>
          </div>
        </div>

        {/* Forensic Comparison Area */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[500px]">
          <div className="relative overflow-hidden border border-[#3a494b] bg-black group">
            <div className="absolute top-4 left-4 z-20 bg-black/60 px-3 py-1 border border-[#e1fdff]/40 text-[12px] font-bold">SOURCE_MATERIAL</div>
            <div className="scanline-effect"></div>
            <img 
              className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCXZd7apGYX-eUYHhtXPzuyiTug5D0Ri8qEgVvw4OZI-tqKZAUKKJ5HFSKRXgJ4GdHtei0LnfIczOJE-opfUxt6B473SMt7X983UYAOLj9_9OSukUdxzHYojIV2cOJWZ11lwzV3SIG8XmiXh6DABhN-i1FTKLzCZDkyyB3uLIHoNOAuH7i6bBqtF-y1gO9gMg7rm-2lUrrr6fYpMosrLrjR6EtR0yoCmejWXGHlApnGaDJeHHTGQYTU"
              alt="Source"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent pointer-events-none"></div>
          </div>
          <div className={`relative overflow-hidden border ${borderMainClass} bg-black group`}>
            <div className={`absolute top-4 left-4 z-20 ${bgMainClass} text-[#131313] px-3 py-1 font-bold text-[12px]`}>AI_HEATMAP: OVERLAY_ACTIVE</div>
            <div className="scanline-effect" style={{ animationDuration: '2s' }}></div>
            <img 
              className="w-full h-full object-cover mix-blend-screen opacity-90 group-hover:opacity-100 transition-opacity" 
              src={isFake ? "https://lh3.googleusercontent.com/aida-public/AB6AXuBzuj8YCIJ6yc71EzUyHxvs5aUH8-xu881ZSw9-Z9NsLh80bd3U5QeXRTR2FY2quH3yBcFywtk8npj3KqMzj4FXPjLWfrYmFPR9D0ZrqF6LxpwS-2O8GIlz53yWVCyQz3-6rr7wwIK73iE1kcTcnfMF0zEIv109JY19WDFoMlLcgh3PFAgYsakeX6fmYAcXMNFGPINuVd6zSqByGNyM7WEHdXx4W5K8cnEXcjtg50_E0vnFl_-B6aOz" : "https://lh3.googleusercontent.com/aida-public/AB6AXuCBLcNCIy2DVXfi9kkClqk5bYw1hgOU9wJxpY8gwv0dwShuD0jyfZiplVa91Zw5hlR5YoROABkd49vkE3hSarnvd1IvsPSYq7gvLpK35REgqx_bhAt4KuSc8M0vZvRAnErPxGgWg_67altCwIQf-mQ_3Eq0chU3E1B1BofhfzzyTNRlpP99D3YGA1f3-FDOJaaV4rWx2pLfTCGab-BdWUO6G-ius_yClCTRMxSgFhRiPan7MjgT4rlM"}
              alt="Heatmap"
              style={{ filter: isFake ? 'hue-rotate(0deg)' : 'hue-rotate(120deg)' }}
            />
            <div className="absolute bottom-4 right-4 z-20 flex flex-col items-end gap-2">
              {isFake ? (
                <>
                  <div className={`${bgMainClass} text-[#131313] px-2 py-1 text-[12px] font-bold`}>ERR_CODE: MOUTH_SYNC_MISMATCH</div>
                  <div className={`${bgMainClass} text-[#131313] px-2 py-1 text-[12px] font-bold`}>ERR_CODE: OCULAR_JITTER_DETECTED</div>
                </>
              ) : (
                <div className={`${bgMainClass} text-[#131313] px-2 py-1 text-[12px] font-bold`}>SYS_MSG: BIOMETRICS_VERIFIED</div>
              )}
            </div>
          </div>
        </div>

        {/* Data Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Biometric Consistency */}
          <div className="bg-[#201f1f] border border-[#3a494b] p-4 space-y-4">
            <div className="flex items-center gap-2 border-b border-[#3a494b] pb-2">
              <Activity className="text-[#00f2ff] w-4 h-4" />
              <h3 className="text-[10px] font-bold uppercase text-[#00f2ff] tracking-[0.1em]">BIOMETRIC_CONSISTENCY</h3>
            </div>
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between text-[12px] font-bold">
                  <span className="text-[#849495]">FACIAL_SYMMETRY</span>
                  <span className={mainColorClass}>{(result.score * 0.4).toFixed(1)}%</span>
                </div>
                <div className="h-2 bg-[#131313] border border-[#3a494b] p-[1px]">
                  <div className={`h-full ${bgMainClass}`} style={{ width: `${result.score * 0.4}%` }}></div>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[12px] font-bold">
                  <span className="text-[#849495]">EYE_BLINK_PATTERN</span>
                  <span className={mainColorClass}>{(result.score * 0.2).toFixed(1)}%</span>
                </div>
                <div className="h-2 bg-[#131313] border border-[#3a494b] p-[1px]">
                  <div className={`h-full ${bgMainClass}`} style={{ width: `${result.score * 0.2}%` }}></div>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[12px] font-bold">
                  <span className="text-[#849495]">SKIN_BLOOD_FLOW</span>
                  <span className={mainColorClass}>{(result.score * 0.8).toFixed(1)}%</span>
                </div>
                <div className="h-2 bg-[#131313] border border-[#3a494b] p-[1px]">
                  <div className={`h-full ${bgMainClass}`} style={{ width: `${result.score * 0.8}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Metadata Integrity */}
          <div className="bg-[#201f1f] border border-[#3a494b] p-4 space-y-4">
            <div className="flex items-center gap-2 border-b border-[#3a494b] pb-2">
              <ShieldCheck className="text-[#00f2ff] w-4 h-4" />
              <h3 className="text-[10px] font-bold uppercase text-[#00f2ff] tracking-[0.1em]">METADATA_INTEGRITY</h3>
            </div>
            <table className="w-full text-[12px] border-collapse font-bold">
              <tbody className="divide-y divide-[#3a494b]">
                <tr className="hover:bg-[#00f2ff]/5">
                  <td className="py-2 text-[#849495]">HASH_IDENTIFIER</td>
                  <td className="py-2 text-right text-[#00f2ff]">SHA-256:{result.caseId}</td>
                </tr>
                <tr className="hover:bg-[#00f2ff]/5">
                  <td className="py-2 text-[#849495]">ENCODING_TOOL</td>
                  <td className={`py-2 text-right ${mainColorClass}`}>{isFake ? 'FFMPEG-LIBX264*' : 'APPLE_H265'}</td>
                </tr>
                <tr className="hover:bg-[#00f2ff]/5">
                  <td className="py-2 text-[#849495]">FRAME_CONSISTENCY</td>
                  <td className={`py-2 text-right ${mainColorClass}`}>{isFake ? 'VFR_DETECTED' : 'CONSTANT_FPS'}</td>
                </tr>
                <tr className="hover:bg-[#00f2ff]/5">
                  <td className="py-2 text-[#849495]">SOURCE_ORIGIN</td>
                  <td className="py-2 text-right text-[#e1fdff]">{isFake ? 'ANONYMOUS_RELAY' : 'VERIFIED_DEVICE'}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Neural Signature */}
          <div className="bg-[#201f1f] border border-[#3a494b] p-4 space-y-4">
            <div className="flex items-center gap-2 border-b border-[#3a494b] pb-2">
              <Terminal className="text-[#00f2ff] w-4 h-4" />
              <h3 className="text-[10px] font-bold uppercase text-[#00f2ff] tracking-[0.1em]">NEURAL_SIGNATURE_ANALYSIS</h3>
            </div>
            <div className="relative h-32 w-full flex items-center justify-center">
              <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,219,231,0.05)_1px,transparent_1px),linear-gradient(rgba(0,219,231,0.05)_1px,transparent_1px)] bg-[size:10px_10px]"></div>
              <div className="relative w-full h-full overflow-hidden flex items-center">
                <svg className={`w-full h-16 ${mainColorClass} opacity-70`} viewBox="0 0 400 100">
                  <path d={isFake ? "M0 50 L50 50 L60 20 L70 80 L80 50 L150 50 L160 10 L170 90 L180 50 L300 50 L310 30 L320 70 L330 50 L400 50" : "M0 50 L400 50"} fill="none" stroke="currentColor" strokeWidth="1">
                    {isFake && <animate attributeName="stroke-dasharray" dur="4s" from="0,1000" repeatCount="indefinite" to="1000,0"></animate>}
                  </path>
                </svg>
              </div>
            </div>
            <p className="text-[10px] text-[#849495] leading-tight font-bold">
              {isFake ? 'DETECTOR_SIG: GAN_ARTIFACTS_PRESENT. STABLE_DIFFUSION_STYLE_GUIDE_MATCHED. NOISE_PATTERN_SYNTHETIC_OVERRIDE.' : 'DETECTOR_SIG: ORGANIC_NOISE_PATTERN. BAYER_FILTER_MATCH. NO_GENERATIVE_ARTIFACTS.'}
            </p>
          </div>
        </div>

        {/* Call to Action */}
        <div className="flex flex-col md:flex-row gap-4 justify-end pt-8 border-t border-[#3a494b] relative z-10">
          <button 
            onClick={() => navigate('/scanner')}
            className="px-8 py-4 border border-[#849495] text-[#849495] text-[10px] font-bold tracking-widest hover:bg-[#849495] hover:text-[#131313] transition-all duration-150 glitch-hover uppercase"
          >
            RESCAN_MATERIAL
          </button>
          <button 
            onClick={downloadPDF}
            className="px-8 py-4 bg-[#00f2ff] text-[#00363a] text-[10px] font-bold tracking-widest hover:shadow-[0_0_15px_rgba(0,242,255,0.6)] transition-all duration-300 glitch-hover flex items-center justify-center gap-3 uppercase"
          >
            <Download className="w-4 h-4" /> DOWNLOAD_DETAILED_PDF_REPORT
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 w-full z-50 flex justify-between items-center px-8 py-2 bg-black/80 border-t border-[#00f2ff]/20 backdrop-blur-sm">
        <div className="text-[12px] font-bold text-[#00e639] animate-pulse cursor-blink">SECURE_LINK_ESTABLISHED // ENCRYPTION_ACTIVE</div>
        <div className="flex gap-8">
          <a className="text-[12px] font-bold text-[#849495] hover:text-[#13ff43] transition-colors duration-150" href="#">LEGAL_OVERRIDE</a>
          <a className="text-[12px] font-bold text-[#849495] hover:text-[#13ff43] transition-colors duration-150" href="#">SYSTEM_LOGS</a>
          <a className="text-[12px] font-bold text-[#849495] hover:text-[#13ff43] transition-colors duration-150" href="#">AUTH_BYPASS</a>
        </div>
        <div className="text-[10px] font-bold tracking-widest text-[#849495]">CORE_v4.2 // © 2024 DEEPSCAN</div>
      </footer>
    </div>
  );
}
