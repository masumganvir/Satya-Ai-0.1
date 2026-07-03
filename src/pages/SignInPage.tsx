import { SignIn } from "@clerk/clerk-react";
import { Shield } from "lucide-react";
import { Link } from "react-router-dom";

export default function SignInPage() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300..700&family=JetBrains+Mono:wght@100..800&display=swap');

        .bg-grid-overlay {
          background-image: 
            linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px);
          background-size: 32px 32px;
        }

        .scanline {
          width: 100%;
          height: 2px;
          background: rgba(0,219,231,0.4);
          position: absolute;
          top: 0;
          left: 0;
          z-index: 10;
          box-shadow: 0 0 10px rgba(0,219,231,0.8);
          animation: scan 5s linear infinite;
        }

        @keyframes scan {
          0%   { top: 0%; }
          100% { top: 100%; }
        }

        /* Override Clerk component colors to match theme */
        .cl-rootBox, .cl-card {
          background: transparent !important;
          box-shadow: none !important;
          border: none !important;
        }
        .cl-headerTitle {
          font-family: 'Space Grotesk', sans-serif !important;
          font-weight: 700 !important;
          font-size: 22px !important;
          color: #e1fdff !important;
          text-transform: uppercase !important;
          letter-spacing: 0.1em !important;
        }
        .cl-headerSubtitle {
          font-family: 'JetBrains Mono', monospace !important;
          font-size: 11px !important;
          color: #b9cacb !important;
          letter-spacing: 0.15em !important;
        }
        .cl-socialButtonsBlockButton {
          background: #1c1b1b !important;
          border: 1px solid #3a494b !important;
          color: #e5e2e1 !important;
          font-family: 'JetBrains Mono', monospace !important;
          font-size: 11px !important;
          font-weight: 700 !important;
          letter-spacing: 0.1em !important;
          border-radius: 0 !important;
          transition: all 0.2s !important;
        }
        .cl-socialButtonsBlockButton:hover {
          border-color: #e1fdff !important;
          background: #e1fdff0f !important;
          box-shadow: 0 0 15px rgba(0,219,231,0.2) !important;
        }
        .cl-dividerRow { color: #3a494b !important; }
        .cl-dividerLine { background: #3a494b !important; }
        .cl-dividerText {
          font-family: 'JetBrains Mono', monospace !important;
          font-size: 10px !important;
          color: #b9cacb !important;
          letter-spacing: 0.15em !important;
        }
        .cl-formFieldLabel {
          font-family: 'JetBrains Mono', monospace !important;
          font-size: 11px !important;
          font-weight: 700 !important;
          letter-spacing: 0.15em !important;
          color: #b9cacb !important;
          text-transform: uppercase !important;
        }
        .cl-formFieldInput {
          background: #0e0e0e !important;
          border: 1px solid #3a494b !important;
          border-radius: 0 !important;
          color: #e1fdff !important;
          font-family: 'JetBrains Mono', monospace !important;
          font-size: 13px !important;
          transition: all 0.2s !important;
        }
        .cl-formFieldInput:focus {
          border-color: #e1fdff !important;
          box-shadow: 0 0 10px rgba(0,219,231,0.2) !important;
          outline: none !important;
        }
        .cl-formButtonPrimary {
          background: #e1fdff !important;
          color: #00363a !important;
          border-radius: 0 !important;
          font-family: 'JetBrains Mono', monospace !important;
          font-size: 13px !important;
          font-weight: 700 !important;
          letter-spacing: 0.1em !important;
          text-transform: uppercase !important;
          box-shadow: 0 0 20px rgba(0,219,231,0.3) !important;
          transition: all 0.2s !important;
        }
        .cl-formButtonPrimary:hover {
          background: #00dbe7 !important;
          box-shadow: 0 0 30px rgba(0,219,231,0.6) !important;
        }
        .cl-footerActionText, .cl-footerActionLink {
          font-family: 'JetBrains Mono', monospace !important;
          font-size: 11px !important;
          color: #b9cacb !important;
        }
        .cl-footerActionLink {
          color: #e1fdff !important;
          font-weight: 700 !important;
        }
        .cl-footerActionLink:hover {
          color: #00f2ff !important;
        }
        .cl-identityPreviewText, .cl-identityPreviewEditButtonIcon {
          color: #e1fdff !important;
        }
        .cl-formFieldSuccessText { color: #ecffe3 !important; }
        .cl-formFieldErrorText { color: #ffb4ab !important; font-family: 'JetBrains Mono', monospace !important; font-size: 11px !important; }
        .cl-otpCodeFieldInput {
          background: #0e0e0e !important;
          border: 1px solid #3a494b !important;
          color: #e1fdff !important;
          font-family: 'JetBrains Mono', monospace !important;
          border-radius: 0 !important;
        }
        .cl-internal-b3fm6y { display: none !important; }
      `}</style>

      <div className="min-h-screen bg-[#131313] font-['JetBrains_Mono'] flex flex-col relative overflow-hidden">
        {/* Background grid */}
        <div className="fixed inset-0 bg-grid-overlay pointer-events-none z-[1]" />
        <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(0,219,231,0.05)_0%,transparent_60%)] pointer-events-none z-[1]" />

        {/* Header */}
        <header className="relative z-20 flex justify-between items-center px-6 md:px-12 h-16 bg-[#131313]/90 backdrop-blur-xl border-b border-[#3a494b]">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#1c1b1b] flex items-center justify-center border border-[#e1fdff]/30 shadow-[0_0_10px_rgba(0,219,231,0.2)]">
              <Shield className="w-4 h-4 text-[#e1fdff]" />
            </div>
            <span className="font-['Space_Grotesk'] text-lg font-bold tracking-[-0.02em] text-[#e1fdff] uppercase">
              SATYA_AI_SYSTEM_V1.0
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[#ecffe3] animate-pulse" />
            <span className="text-[10px] font-bold tracking-[0.2em] text-[#ecffe3]">SECURE_CHANNEL_ACTIVE</span>
          </div>
        </header>

        {/* Main */}
        <main className="relative z-10 flex flex-1 items-center justify-center py-12 px-4">
          <div className="w-full max-w-md flex flex-col gap-6">
            
            {/* Terminal header card */}
            <div className="border border-[#3a494b] bg-[#0e0e0e]/90 backdrop-blur-xl relative overflow-hidden shadow-[0_0_40px_rgba(0,219,231,0.08)]">
              <div className="scanline" />
              <div className="p-4 border-b border-[#3a494b] bg-[#1c1b1b] flex justify-between items-center">
                <span className="text-[11px] font-bold tracking-[0.2em] text-[#e1fdff]">AUTH_TERMINAL_v4.0</span>
                <span className="text-[#ecffe3] text-[10px] animate-pulse font-bold">ENCRYPTED</span>
              </div>

              <div className="p-6 flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-[#3a494b] text-[14px] font-bold">///</span>
                  <span className="text-[13px] font-bold tracking-[0.15em] text-[#b9cacb] uppercase">Access Protocol</span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[10px] font-bold">
                  <div className="bg-[#1c1b1b] border border-[#3a494b] p-2 flex flex-col items-center gap-1">
                    <span className="text-[#ecffe3]">AES-256</span>
                    <span className="text-[#3a494b] text-[9px]">ENCRYPTION</span>
                  </div>
                  <div className="bg-[#1c1b1b] border border-[#3a494b] p-2 flex flex-col items-center gap-1">
                    <span className="text-[#e1fdff]">2FA</span>
                    <span className="text-[#3a494b] text-[9px]">AUTH_MODE</span>
                  </div>
                  <div className="bg-[#1c1b1b] border border-[#3a494b] p-2 flex flex-col items-center gap-1">
                    <span className="text-[#ffb4ab]">ZERO-K</span>
                    <span className="text-[#3a494b] text-[9px]">TRUST_MODEL</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Clerk Sign-In Component */}
            <div className="border border-[#3a494b] bg-[#0e0e0e]/90 backdrop-blur-xl p-6 shadow-[0_0_40px_rgba(0,0,0,0.6)]">
              <SignIn
                routing="path"
                path="/sign-in"
                signUpUrl="/sign-up"
                appearance={{
                  variables: {
                    colorPrimary: "#e1fdff",
                    colorBackground: "transparent",
                    colorText: "#e5e2e1",
                    colorTextSecondary: "#b9cacb",
                    colorInputBackground: "#0e0e0e",
                    colorInputText: "#e1fdff",
                    borderRadius: "0px",
                    fontFamily: "JetBrains Mono, monospace",
                  },
                  elements: {
                    card: "shadow-none bg-transparent border-none",
                    rootBox: "w-full",
                  }
                }}
              />
            </div>

            {/* Footer note */}
            <div className="border-l-2 border-[#3a494b] pl-4 text-[10px] font-bold tracking-[0.15em] text-[#3a494b] uppercase">
              BY LOGGING IN YOU AGREE TO THE<br />
              <span className="text-[#b9cacb]">SATYA AI DETECTION SYSTEM TERMS</span>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
