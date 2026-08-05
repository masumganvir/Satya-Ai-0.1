import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import * as THREE from "three";
import { useAuth } from "@clerk/clerk-react";
import { 
  Shield, ChevronRight, ExternalLink, FileSearch, Search, 
  ShieldCheck, FileText, Fingerprint, Network, Cpu, Sun, 
  Layers, Info, CheckCircle2, Code, Instagram, PlaySquare, LogIn, LogOut
} from "lucide-react";
import NeuralNodeLogo from "@/components/NeuralNodeLogo";

export default function LandingPage() {
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const neuralNodeContainerRef = useRef<HTMLDivElement>(null);
  const { isSignedIn } = useAuth();

  useEffect(() => {
    // --- Full-Page Background Shader ---
    const bgCanvas = bgCanvasRef.current;
    if (bgCanvas) {
      const gl = bgCanvas.getContext('webgl');
      if (gl) {
        const vertexShaderSource = `
            attribute vec2 position;
            varying vec2 v_texCoord;
            void main() {
                v_texCoord = position * 0.5 + 0.5;
                v_texCoord.y = 1.0 - v_texCoord.y;
                gl_Position = vec4(position, 0.0, 1.0);
            }
        `;

        const fragmentShaderSource = `
            precision highp float;
            varying vec2 v_texCoord;
            uniform float u_time;
            uniform vec2 u_resolution;

            float random(vec2 st) {
                return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
            }

            float noise(vec2 st) {
                vec2 i = floor(st);
                vec2 f = fract(st);
                float a = random(i);
                float b = random(i + vec2(1.0, 0.0));
                float c = random(i + vec2(0.0, 1.0));
                float d = random(i + vec2(1.0, 1.0));
                vec2 u = f * f * (3.0 - 2.0 * f);
                return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
            }

            void main() {
                vec2 uv = v_texCoord;
                float scan = sin(uv.y * 50.0 + u_time * 1.5) * 0.5 + 0.5;
                scan = pow(scan, 8.0);
                float n = noise(uv * 100.0 + u_time * 0.1);
                float flow = noise(vec2(uv.x * 20.0, uv.y * 5.0 - u_time * 0.8));
                flow = step(0.92, flow);
                vec3 color = vec3(0.005, 0.015, 0.02); 
                color += vec3(0.0, 0.08, 0.12) * scan;
                color += vec3(0.0, 0.4, 0.5) * flow * 0.15;
                float vignette = 1.0 - length(uv - 0.5) * 1.2;
                color *= clamp(vignette, 0.3, 1.0);
                gl_FragColor = vec4(color, 1.0);
            }
        `;

        const createShader = (gl: WebGLRenderingContext, type: number, source: string) => {
            const shader = gl.createShader(type)!;
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            return shader;
        }

        const program = gl.createProgram()!;
        gl.attachShader(program, createShader(gl, gl.VERTEX_SHADER, vertexShaderSource));
        gl.attachShader(program, createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource));
        gl.linkProgram(program);
        gl.useProgram(program);

        const positionBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);

        const positionLocation = gl.getAttribLocation(program, 'position');
        gl.enableVertexAttribArray(positionLocation);
        gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

        const uTimeLocation = gl.getUniformLocation(program, 'u_time');
        const uResLocation = gl.getUniformLocation(program, 'u_resolution');

        let animationId: number;
        const renderBg = (time: number) => {
            bgCanvas.width = window.innerWidth;
            bgCanvas.height = window.innerHeight;
            gl.viewport(0, 0, bgCanvas.width, bgCanvas.height);
            gl.uniform1f(uTimeLocation, time * 0.001);
            gl.uniform2f(uResLocation, bgCanvas.width, bgCanvas.height);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
            animationId = requestAnimationFrame(renderBg);
        }
        animationId = requestAnimationFrame(renderBg);

        return () => cancelAnimationFrame(animationId);
      }
    }
  }, []);

  useEffect(() => {
    // --- Central Scanning Module Animation ---
    const container = neuralNodeContainerRef.current;
    if (!container) return;

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 400;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const geometry = new THREE.IcosahedronGeometry(1.6, 1);
    const material = new THREE.MeshPhongMaterial({
        color: 0x00f2ff,
        wireframe: true,
        transparent: true,
        opacity: 0.6,
        emissive: 0x00f2ff,
        emissiveIntensity: 0.4
    });

    const neuralNode = new THREE.Mesh(geometry, material);
    scene.add(neuralNode);

    const coreGeo = new THREE.SphereGeometry(0.5, 32, 32);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x00f2ff, transparent: true, opacity: 0.8 });
    const core = new THREE.Mesh(coreGeo, coreMat);
    neuralNode.add(core);

    const light = new THREE.PointLight(0x00f2ff, 2, 100);
    light.position.set(5, 5, 5);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0x404040));

    camera.position.z = 4.5;

    let animationId: number;
    const animateNeural = () => {
        animationId = requestAnimationFrame(animateNeural);
        neuralNode.rotation.x += 0.003;
        neuralNode.rotation.y += 0.006;
        const time = Date.now() * 0.0015;
        core.scale.setScalar(1 + Math.sin(time) * 0.15);
        material.opacity = 0.4 + Math.sin(time) * 0.2;
        renderer.render(scene, camera);
    }
    animateNeural();

    const handleResize = () => {
        const w = container.clientWidth;
        const h = container.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
        cancelAnimationFrame(animationId);
        window.removeEventListener('resize', handleResize);
        if (container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
        renderer.dispose();
    };
  }, []);

  const judges = [
    { 
      id: 1, icon: Fingerprint, name: "Forensic & Biometric", sub: "FACIAL ANALYSIS EXPERT", 
      desc: <><span className="text-[#e1fdff] font-bold">Analyzes facial features</span>, biometric patterns, and anatomical consistency to flag synthetic generation.</>, 
      color: "text-[#e1fdff]", border: "border-[#e1fdff]/40", bg: "bg-[#e1fdff]/10" 
    },
    { 
      id: 2, icon: Network, name: "AI Artifacts Expert", sub: "NEURAL PATTERN ANALYST", 
      desc: <><span className="text-[#ffb4ab] font-bold">Detects GAN signatures</span>, diffusion model artifacts, and deep neural network inconsistencies.</>, 
      color: "text-[#ffb4ab]", border: "border-[#ffb4ab]/40", bg: "bg-[#ffb4ab]/10" 
    },
    { 
      id: 3, icon: Layers, name: "Evidence Evaluator", sub: "CONTEXTUAL ANALYST", 
      desc: <><span className="text-[#ecffe3] font-bold">Evaluates scene plausibility</span>, spatial framing, contextual consistency, and semantic coherence.</>, 
      color: "text-[#ecffe3]", border: "border-[#ecffe3]/40", bg: "bg-[#ecffe3]/10" 
    },
    { 
      id: 4, icon: Sun, name: "Physics & Lighting", sub: "OPTICAL FORENSICS", 
      desc: <><span className="text-[#00f2ff] font-bold">Examines lighting physics</span>, shadow consistency, and complex material reflection models.</>, 
      color: "text-[#00f2ff]", border: "border-[#00f2ff]/40", bg: "bg-[#00f2ff]/10" 
    },
    { 
      id: 5, icon: Shield, name: "Chief Justice", sub: "HOLISTIC ANALYST", 
      desc: <><span className="text-[#00dbe7] font-bold">Synthesizes all evidence</span> across every node and delivers the final authoritative algorithmic verdict.</>, 
      color: "text-[#00dbe7]", border: "border-[#00dbe7]/40", bg: "bg-[#00dbe7]/10" 
    },
    { 
      id: 6, icon: Cpu, name: "SynthID Detector", sub: "AI GENERATION SPECIALIST", 
      desc: <><span className="text-[#b9cacb] font-bold">Detects SynthID watermarks</span> and decodes Google AI-specific generation signatures.</>, 
      color: "text-[#b9cacb]", border: "border-[#3a494b]", bg: "bg-[#3a494b]/30" 
    }
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300..700&family=JetBrains+Mono:wght@100..800&family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap');
        
        .scanline {
            width: 100%;
            height: 2px;
            background: rgba(0, 219, 231, 0.5);
            position: absolute;
            top: 0;
            left: 0;
            z-index: 10;
            box-shadow: 0 0 10px rgba(0, 219, 231, 0.8);
            animation: scan 4s linear infinite;
        }

        @keyframes scan {
            0% { top: 0%; }
            100% { top: 100%; }
        }

        .glitch-text {
            position: relative;
            animation: main-glitch 4s infinite;
        }
        
        .glitch-text::before,
        .glitch-text::after {
            content: "SATYA_AI_SYSTEM_V1.0";
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            opacity: 0.8;
        }
        
        .glitch-text::before {
            color: #00f2ff;
            z-index: -1;
            animation: glitch-offset 3s infinite;
        }
        
        .glitch-text::after {
            color: #ff003c;
            z-index: -2;
            animation: glitch-offset 2s infinite reverse;
        }

        @keyframes main-glitch {
            0%, 90%, 100% { transform: skew(0); }
            91% { transform: skew(5deg); }
            92% { transform: skew(-5deg); }
            93% { transform: skew(2deg); }
        }

        @keyframes glitch-offset {
            0%, 100% { transform: translate(0); }
            20% { transform: translate(-2px, 1px); }
            40% { transform: translate(2px, -1px); }
            60% { transform: translate(-1px, 2px); }
            80% { transform: translate(1px, -2px); }
        }

        .glitch-hover:hover {
            animation: glitch 0.2s linear infinite;
        }

        @keyframes glitch {
            0% { transform: translate(0); }
            20% { transform: translate(-2px, 2px); }
            40% { transform: translate(-2px, -2px); }
            60% { transform: translate(2px, 2px); }
            80% { transform: translate(2px, -2px); }
            100% { transform: translate(0); }
        }

        .bg-grid-overlay {
            background-image: 
                linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
            background-size: 32px 32px;
        }
      `}</style>

      <div className="bg-[#131313] text-[#e5e2e1] min-h-screen overflow-x-hidden font-['JetBrains_Mono'] selection:bg-[#e1fdff] selection:text-[#00363a]">
        
        {/* Full Page Background Shader Container */}
        <canvas ref={bgCanvasRef} className="fixed inset-0 z-0 pointer-events-none opacity-60" />
        
        {/* Global Background Elements */}
        <div className="fixed inset-0 bg-grid-overlay pointer-events-none z-[1]"></div>
        <div className="fixed inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.8)_100%)] pointer-events-none z-[1]"></div>
        
        {/* Top Navigation Bar */}
        <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-6 md:px-12 h-16 bg-[#131313]/80 backdrop-blur-xl border-b border-[#3a494b] shadow-[0_0_8px_rgba(0,219,231,0.3)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md shadow-[0_0_10px_rgba(0,219,231,0.3)] hover:scale-105 transition-transform hover:drop-shadow-[0_0_10px_rgba(0,242,255,0.9)] flex items-center justify-center">
              <NeuralNodeLogo size={40} />
            </div>
            <Link to="/" className="font-['Space_Grotesk'] text-xl md:text-[24px] font-semibold tracking-[-0.02em] text-[#e1fdff] uppercase glitch-text">SATYA_AI_SYSTEM_V1.0</Link>
          </div>
          
          <nav className="hidden lg:flex gap-8 items-center h-full">
            <a className="text-[10px] tracking-[0.1em] font-bold text-[#e1fdff] border-b border-[#e1fdff] pb-1 transition-all" href="#">SYSTEM_STATUS</a>
            <a className="text-[10px] tracking-[0.1em] font-bold text-[#b9cacb] hover:text-[#e1fdff] transition-colors hover:bg-[#e1fdff]/10 px-2 py-1 rounded" href="#">ALGORITHMS</a>
            <a className="text-[10px] tracking-[0.1em] font-bold text-[#b9cacb] hover:text-[#e1fdff] transition-colors hover:bg-[#e1fdff]/10 px-2 py-1 rounded" href="#">NETWORK_NODES</a>
            <a className="text-[10px] tracking-[0.1em] font-bold text-[#b9cacb] hover:text-[#e1fdff] transition-colors hover:bg-[#e1fdff]/10 px-2 py-1 rounded" href="#">EKOAHAMDUTIVNASTI</a>
          </nav>
          
          <div className="flex items-center gap-4">
            {isSignedIn ? (
              <Link to="/dashboard">
                <button className="border border-[#e1fdff] px-4 py-2 text-[10px] tracking-[0.1em] font-bold text-[#e1fdff] hover:bg-[#e1fdff] hover:text-[#00363a] transition-all active:scale-95 glitch-hover flex items-center gap-2">
                  <PlaySquare className="w-3 h-3" /> INITIALIZE_DASHBOARD
                </button>
              </Link>
            ) : (
              <Link to="/sign-in">
                <button className="border border-[#00f2ff] px-4 py-2 text-[10px] tracking-[0.1em] font-bold text-[#00f2ff] hover:bg-[#00f2ff] hover:text-[#00363a] transition-all active:scale-95 glitch-hover flex items-center gap-2">
                  <LogIn className="w-3 h-3" /> SYSTEM_LOGIN
                </button>
              </Link>
            )}
          </div>
        </header>

        <main className="relative z-10 pt-24 pb-12 px-4 md:px-12 max-w-[1440px] mx-auto">
          
          {/* Top Alert */}
          <div className="mb-12 mt-4 max-w-4xl mx-auto">
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex items-center gap-3 px-4 py-3 bg-[#1c1b1b]/80 border border-[#3a494b] rounded-md text-[13px] font-bold text-[#e1fdff] shadow-[0_0_15px_rgba(0,255,255,0.05)] backdrop-blur-sm tracking-wide"
            >
              <Info className="w-5 h-5 text-[#e1fdff]" />
              <span>[SYSTEM_ALERT] Welcome to <span className="text-[#00f2ff] px-1">Satya AI</span> Deep Fake Detection Kernel. <span className="text-[#ecffe3]">Secure session established.</span></span>
            </motion.div>
          </div>

          {/* Hero Section */}
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-32">
            
            {/* Left Content */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}
              className="flex flex-col gap-6 relative z-10"
            >
              <div className="px-3 py-1 bg-[#1c1b1b] border border-[#3a494b] self-start text-[11px] font-bold tracking-[0.2em] text-[#ecffe3] flex items-center gap-2 shadow-[0_0_10px_rgba(114,255,112,0.1)]">
                <div className="w-2 h-2 rounded-full bg-[#ecffe3] animate-pulse shadow-[0_0_8px_rgba(114,255,112,1)]" />
                ACTIVE_NODE: DEEPFAKE_DETECTION
              </div>

              <h1 className="font-['Space_Grotesk'] text-5xl md:text-7xl font-bold tracking-[-0.04em] leading-[1.1] uppercase">
                <span className="text-[#e1fdff] block mb-2 drop-shadow-[0_0_15px_rgba(0,219,231,0.3)]">INDIA'S FIRST</span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ffb4ab] to-[#ff003c]">SYNTHETIC_MEDIA</span><br />
                <span className="text-[#e5e2e1] block mt-2">DETECTION_ENGINE</span>
              </h1>

              <p className="text-[#b9cacb] text-sm md:text-[15px] leading-relaxed max-w-2xl mt-4 font-medium tracking-wide">
                Advanced <span className="text-[#e1fdff] font-bold">AI-powered algorithmic analysis</span> to identify <span className="text-[#ffb4ab] font-bold">manipulated media</span> and <span className="text-[#00f2ff] font-bold">cryptographic traces</span> with state-of-the-art deepfake detection technology. Built to safeguard <span className="text-[#e1fdff] font-bold">digital integrity</span> across neural networks.
              </p>

              <div className="text-[11px] font-bold tracking-[0.3em] text-[#3a494b] mt-4 uppercase border-l-2 border-[#3a494b] pl-4 py-1">
                DEVELOPED BY SFT.ER. TRISHA KATRE (CSE - CYBER SECURITY)<br/>
                <span className="text-[#e1fdff]">@ SATYA AI CORE</span>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 mt-8">
                {isSignedIn ? (
                  <Link to="/dashboard">
                    <button className="w-full sm:w-auto bg-[#e1fdff] text-[#00363a] hover:bg-[#00dbe7] font-bold px-8 py-4 text-[13px] tracking-[0.1em] shadow-[0_0_20px_rgba(0,219,231,0.4)] transition-all flex items-center justify-center gap-2 glitch-hover">
                      EXECUTE_ANALYSIS <ChevronRight className="w-5 h-5" />
                    </button>
                  </Link>
                ) : (
                  <Link to="/sign-in">
                    <button className="w-full sm:w-auto bg-[#00f2ff] text-[#00363a] hover:bg-[#00dbe7] font-bold px-8 py-4 text-[13px] tracking-[0.1em] shadow-[0_0_20px_rgba(0,219,231,0.4)] transition-all flex items-center justify-center gap-2 glitch-hover">
                      AUTHENTICATE_TO_EXECUTE <LogIn className="w-5 h-5" />
                    </button>
                  </Link>
                )}
                <button className="w-full sm:w-auto border border-[#3a494b] text-[#b9cacb] hover:bg-[#1c1b1b] hover:text-[#e1fdff] font-bold py-4 px-8 text-[13px] tracking-[0.1em] transition-all flex items-center justify-center gap-2">
                  READ_PROTOCOLS <ExternalLink className="w-5 h-5" />
                </button>
              </div>
            </motion.div>

            {/* Right Content - 3D Scanner Element */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1 }}
              className="relative hidden lg:flex justify-center"
            >
              <div className="w-full max-w-md aspect-square border border-[#3a494b] bg-[#0e0e0e]/80 backdrop-blur-xl relative overflow-hidden flex flex-col group hover:border-[#e1fdff] transition-all duration-700 shadow-[0_0_40px_rgba(0,219,231,0.1)]">
                <div className="scanline"></div>
                <div className="p-4 border-b border-[#3a494b] flex justify-between items-center bg-[#1c1b1b]">
                  <span className="text-[11px] font-bold tracking-[0.2em] text-[#e1fdff]">NEURAL_CORE_VISUALIZER</span>
                  <span className="text-[#ecffe3] text-[11px] animate-pulse font-bold">100% ONLINE</span>
                </div>
                
                {/* 3D Container */}
                <div ref={neuralNodeContainerRef} className="flex-1 w-full relative z-10" />

                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,219,231,0.1)_0%,transparent_70%)] pointer-events-none" />

                <div className="p-4 border-t border-[#3a494b] bg-[#1c1b1b] flex flex-col gap-1 text-[11px] font-bold text-[#b9cacb]">
                  <div className="flex justify-between"><span>CORE_TEMP:</span><span className="text-[#e1fdff]">42°C</span></div>
                  <div className="flex justify-between"><span>THREAT_DETECTION:</span><span className="text-[#ffb4ab]">ACTIVE</span></div>
                  <div className="flex justify-between"><span>LATENCY:</span><span className="text-[#ecffe3]">2.4ms</span></div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Horizontal Data Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 z-20 mb-32">
            <div className="bg-[#1c1b1b]/90 backdrop-blur-sm p-6 border border-[#3a494b] flex flex-col items-center justify-center hover:bg-[#e1fdff]/5 transition-colors">
              <span className="text-[#e1fdff] font-bold text-3xl">99.9%</span>
              <span className="text-[11px] tracking-[0.1em] text-[#b9cacb] font-bold mt-2">DETECTION_ACCURACY</span>
            </div>
            <div className="bg-[#1c1b1b]/90 backdrop-blur-sm p-6 border border-[#3a494b] flex flex-col items-center justify-center hover:bg-[#e1fdff]/5 transition-colors">
              <span className="text-[#ecffe3] font-bold text-3xl">09/10</span>
              <span className="text-[11px] tracking-[0.1em] text-[#b9cacb] font-bold mt-2">ENCRYPTION_LEVEL</span>
            </div>
            <div className="bg-[#1c1b1b]/90 backdrop-blur-sm p-6 border border-[#3a494b] flex flex-col items-center justify-center hover:bg-[#e1fdff]/5 transition-colors">
              <span className="text-[#e1fdff] font-bold text-3xl">0.89</span>
              <span className="text-[11px] tracking-[0.1em] text-[#b9cacb] font-bold mt-2">TRUST_SCORE</span>
            </div>
            <div className="bg-[#1c1b1b]/90 backdrop-blur-sm p-6 border border-[#3a494b] flex flex-col items-center justify-center hover:bg-[#e1fdff]/5 transition-colors">
              <span className="text-[#ffb4ab] font-bold text-3xl">6_JUDGE</span>
              <span className="text-[11px] tracking-[0.1em] text-[#b9cacb] font-bold mt-2">CONSENSUS_ENGINE</span>
            </div>
          </div>

          {/* Advanced Capabilities Section */}
          <section className="mb-32">
            <div className="text-center mb-16 flex flex-col items-center">
              <div className="px-4 py-2 border border-[#3a494b] bg-[#1c1b1b] flex items-center gap-2 mb-6">
                <Shield className="w-5 h-5 text-[#e1fdff]" />
                <span className="text-[11px] tracking-[0.2em] text-[#e1fdff] font-bold uppercase">SYSTEM_CAPABILITIES</span>
              </div>
              <h2 className="font-['Space_Grotesk'] text-4xl md:text-5xl font-bold text-[#e1fdff] mb-4 uppercase drop-shadow-[0_0_8px_rgba(0,219,231,0.5)]">
                ADVANCED_MODULES
              </h2>
              <p className="text-[#b9cacb] max-w-2xl mx-auto text-[14px] font-medium leading-relaxed tracking-wide">
                Satya AI combines <span className="text-[#e1fdff] font-bold">cutting-edge AI models</span> with specialized algorithms to detect even the most sophisticated deepfakes through a highly complex <span className="text-[#ecffe3] font-bold">multi-stage pipeline</span>.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {/* Card 1 */}
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="bg-[#1c1b1b]/80 border border-[#3a494b] p-8 hover:border-[#e1fdff]/50 transition-colors group relative overflow-hidden backdrop-blur-md">
                <div className="absolute top-0 left-0 w-full h-1 bg-[#3a494b] group-hover:bg-[#e1fdff] transition-colors" />
                <div className="w-14 h-14 bg-[#0e0e0e] border border-[#3a494b] flex items-center justify-center mb-6 group-hover:shadow-[0_0_15px_rgba(0,219,231,0.3)] group-hover:border-[#e1fdff] transition-all">
                  <FileSearch className="w-7 h-7 text-[#e1fdff]" />
                </div>
                <h3 className="text-[18px] font-bold text-[#e1fdff] mb-3 uppercase tracking-wide">Image_Analysis</h3>
                <p className="text-[13px] text-[#b9cacb] mb-6 leading-relaxed">
                  Detects <span className="text-[#e1fdff] font-bold">manipulation artifacts</span>, lighting inconsistencies, and texture anomalies in images with surgical precision.
                </p>
                <ul className="space-y-4">
                  {["Facial feature analysis", "Lighting inconsistency", "Texture examination"].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-[13px] text-[#e5e2e1] font-bold">
                      <CheckCircle2 className="w-5 h-5 text-[#ecffe3] shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
              </motion.div>

              {/* Card 2 */}
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="bg-[#1c1b1b]/80 border border-[#3a494b] p-8 hover:border-[#ffb4ab]/50 transition-colors group relative overflow-hidden backdrop-blur-md">
                <div className="absolute top-0 left-0 w-full h-1 bg-[#3a494b] group-hover:bg-[#ffb4ab] transition-colors" />
                <div className="w-14 h-14 bg-[#0e0e0e] border border-[#3a494b] flex items-center justify-center mb-6 group-hover:shadow-[0_0_15px_rgba(255,180,171,0.3)] group-hover:border-[#ffb4ab] transition-all">
                  <ShieldCheck className="w-7 h-7 text-[#ffb4ab]" />
                </div>
                <h3 className="text-[18px] font-bold text-[#ffb4ab] mb-3 uppercase tracking-wide">Multi-Judge_Sys</h3>
                <p className="text-[13px] text-[#b9cacb] mb-6 leading-relaxed">
                  Six specialized AI judges independently analyze the same media, providing a <span className="text-[#ffb4ab] font-bold">consensus verdict</span> for unmatched accuracy.
                </p>
                <ul className="space-y-4">
                  {["6 specialized AI nodes", "Consensus algorithms", "Detailed forensic logs"].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-[13px] text-[#e5e2e1] font-bold">
                      <CheckCircle2 className="w-5 h-5 text-[#ffb4ab] shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
              </motion.div>

              {/* Card 3 */}
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="bg-[#1c1b1b]/80 border border-[#3a494b] p-8 hover:border-[#ecffe3]/50 transition-colors group relative overflow-hidden backdrop-blur-md">
                <div className="absolute top-0 left-0 w-full h-1 bg-[#3a494b] group-hover:bg-[#ecffe3] transition-colors" />
                <div className="w-14 h-14 bg-[#0e0e0e] border border-[#3a494b] flex items-center justify-center mb-6 group-hover:shadow-[0_0_15px_rgba(114,255,112,0.3)] group-hover:border-[#ecffe3] transition-all">
                  <FileText className="w-7 h-7 text-[#ecffe3]" />
                </div>
                <h3 className="text-[18px] font-bold text-[#ecffe3] mb-3 uppercase tracking-wide">Data_Reports</h3>
                <p className="text-[13px] text-[#b9cacb] mb-6 leading-relaxed">
                  Generate comprehensive <span className="text-[#ecffe3] font-bold">PDF reports</span> with detailed analysis, perfect for investigators and cybersecurity professionals.
                </p>
                <ul className="space-y-4">
                  {["Detailed documentation", "Confidence metrics map", "Case ID tracking keys"].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-[13px] text-[#e5e2e1] font-bold">
                      <CheckCircle2 className="w-5 h-5 text-[#ecffe3] shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>
          </section>

          {/* Decision Process Timeline */}
          <section className="mb-32">
            <div className="flex flex-col items-center mb-16">
              <div className="px-4 py-2 border border-[#3a494b] bg-[#1c1b1b] flex items-center gap-2 mb-6">
                <Search className="w-5 h-5 text-[#e1fdff]" />
                <span className="text-[11px] tracking-[0.2em] text-[#e1fdff] font-bold uppercase">ALGORITHMIC_TIMELINE</span>
              </div>
              <h2 className="font-['Space_Grotesk'] text-4xl md:text-5xl font-bold text-[#e1fdff] mb-4 uppercase drop-shadow-[0_0_8px_rgba(0,219,231,0.5)] text-center">
                DECISION_PROTOCOL
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6 relative">
              {/* Connecting line */}
              <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-px bg-[#3a494b] z-0" />
              
              {[
                { step: "01", title: "MEDIA_INGESTION", desc: <><span className="text-[#e1fdff] font-bold">System allocates memory</span> and prepares buffer stream for deep forensic examination.</>, tag: "BUFFER_LOAD" },
                { step: "02", title: "PARALLEL_ANALYSIS", desc: <>Six distinct <span className="text-[#e1fdff] font-bold">AI kernels</span> independently examine the media across different heuristic domains.</>, tag: "COMPUTING" },
                { step: "03", title: "VERDICT_COMPILATION", desc: <>Chief Justice node aggregates all 6 results to output a final <span className="text-[#e1fdff] font-bold">cryptographic decision</span>.</>, tag: "FINAL_HASH" }
              ].map((s, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }}
                  className="bg-[#1c1b1b]/90 border border-[#3a494b] p-8 relative z-10 hover:border-[#e1fdff]/50 transition-colors backdrop-blur-md shadow-[0_0_15px_rgba(0,0,0,0.5)]"
                >
                  <div className="w-14 h-14 bg-[#0e0e0e] border border-[#e1fdff] flex items-center justify-center text-[#e1fdff] font-bold text-[18px] mb-6 shadow-[0_0_15px_rgba(0,219,231,0.3)]">
                    {s.step}
                  </div>
                  <h3 className="text-[16px] font-bold text-[#e1fdff] mb-3 tracking-wider">{s.title}</h3>
                  <p className="text-[13px] text-[#b9cacb] mb-6 leading-relaxed">{s.desc}</p>
                  <div className="flex items-center gap-2 text-[#e1fdff]/80 text-[11px] font-bold tracking-[0.2em] uppercase">
                    <span className="w-2 h-2 rounded-full bg-[#e1fdff] animate-pulse" /> {s.tag}
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* 6 Specialized Judges */}
          <section className="mb-32">
            <div className="mb-16">
              <h2 className="font-['Space_Grotesk'] text-4xl md:text-5xl font-bold text-[#e1fdff] uppercase drop-shadow-[0_0_8px_rgba(0,219,231,0.5)] flex items-center gap-4">
                <span className="text-[#3a494b]">//</span> SIX_JUDGE_SYSTEM
              </h2>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {judges.map((judge, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                  className={`bg-[#1c1b1b]/80 border ${judge.border} p-8 transition-all group duration-300 backdrop-blur-sm hover:bg-[#201f1f] shadow-[0_4px_20px_rgba(0,0,0,0.4)]`}
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className={`w-12 h-12 flex shrink-0 items-center justify-center font-bold text-[16px] ${judge.bg} ${judge.color} border ${judge.border}`}>
                      N{judge.id}
                    </div>
                    <judge.icon className={`w-8 h-8 ${judge.color} opacity-50 group-hover:opacity-100 transition-opacity`} />
                  </div>
                  <h4 className={`text-[16px] font-bold ${judge.color} uppercase tracking-wide mb-1`}>{judge.name}</h4>
                  <p className={`text-[11px] font-bold tracking-[0.1em] text-[#b9cacb] uppercase mb-5 border-b border-[#3a494b] pb-2`}>{judge.sub}</p>
                  <p className="text-[13px] text-[#e5e2e1] leading-relaxed font-medium">
                    {judge.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Consensus Decision Algorithm */}
          <section className="mb-32">
            <div className="bg-[#0e0e0e]/90 border border-[#3a494b] p-8 lg:p-12 hover:border-[#e1fdff]/50 transition-colors relative overflow-hidden shadow-[0_0_30px_rgba(0,0,0,0.6)]">
              <div className="absolute top-0 right-0 w-64 h-64 bg-[#e1fdff]/5 rounded-full blur-[100px] pointer-events-none" />
              
              <h2 className="text-2xl md:text-3xl font-bold text-[#e1fdff] mb-8 flex items-center gap-3 uppercase font-['Space_Grotesk']">
                <Code className="w-8 h-8 text-[#00f2ff]" /> Consensus_Decision_Algorithm
              </h2>
              
              <div className="grid md:grid-cols-2 gap-12 mb-12 relative z-10">
                <div>
                  <h3 className="text-[15px] font-bold text-[#b9cacb] mb-6 tracking-[0.1em] border-b border-[#3a494b] pb-3 uppercase">Execution_Path</h3>
                  <ul className="space-y-5">
                    {[
                      <><span className="text-[#e1fdff] font-bold">Independently evaluates matrix variables</span> per node.</>,
                      <><span className="text-[#e1fdff] font-bold">Outputs binary (0/1) verdicts</span> mapped to confidence weights.</>,
                      <>Chief Justice node executes <span className="text-[#e1fdff] font-bold">cryptographic synthesis</span>.</>,
                      <>Majority consensus dictates the <span className="text-[#e1fdff] font-bold">final digital signature</span>.</>
                    ].map((text, i) => (
                      <li key={i} className="flex items-start gap-4">
                        <span className="text-[#00f2ff] font-bold text-[11px] mt-1 bg-[#00f2ff]/10 px-1 py-0.5 border border-[#00f2ff]/30">[{i+1}]</span>
                        <span className="text-[13px] text-[#e5e2e1] font-medium leading-relaxed">{text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#b9cacb] mb-6 tracking-[0.1em] border-b border-[#3a494b] pb-3 uppercase">System_Advantages</h3>
                  <ul className="space-y-5">
                    {[
                      { title: "ZERO_BIAS", desc: "Multiple independent nodes prevent algorithmic fail-states." },
                      { title: "DOMAIN_FOCUS", desc: "Heuristic isolation increases threat detection depth." },
                      { title: "HIGH_ACCURACY", desc: "Consensus mechanics drastically reduce false positive/negative rates." }
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-4">
                        <span className="text-[#ecffe3] font-bold text-[14px] mt-0.5">&gt;</span>
                        <span className="text-[13px] text-[#e5e2e1] font-medium leading-relaxed">
                          <strong className="text-[#ecffe3] mr-2">{item.title}:</strong>{item.desc}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-[#1c1b1b] border border-[#ffb4ab]/30 p-6 relative z-10 shadow-[0_0_15px_rgba(255,180,171,0.1)]">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-3 h-3 bg-[#ffb4ab] animate-pulse shadow-[0_0_8px_rgba(255,180,171,0.8)]" />
                  <span className="text-[12px] font-bold tracking-[0.2em] text-[#ffb4ab] uppercase">Advanced AI Core Warning</span>
                </div>
                <p className="text-[13px] text-[#b9cacb] leading-relaxed font-medium">
                  Satya AI leverages proprietary AI models with deep <span className="text-[#ffb4ab] font-bold">multimodal context capability</span>. Attempting to bypass the scanner with adversarial noise patterns or minor cropping will be instantly flagged by the <span className="text-[#e1fdff] font-bold">AI Artifacts Expert node</span>.
                </p>
              </div>
            </div>
          </section>

          {/* Developer Section */}
          <section className="mb-20">
            <motion.div 
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="border border-[#3a494b] bg-[#1c1b1b]/90 backdrop-blur-md p-8 md:p-12 flex flex-col md:flex-row items-center gap-12 shadow-[0_0_40px_rgba(0,0,0,0.5)]"
            >
              {/* Avatar Box */}
              <div className="relative w-48 h-48 md:w-56 md:h-56 shrink-0 border-2 border-[#e1fdff]/30 p-3 group bg-[#0e0e0e]">
                <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-[#e1fdff] -translate-x-3 -translate-y-3 transition-transform group-hover:translate-x-0 group-hover:translate-y-0" />
                <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-[#e1fdff] translate-x-3 translate-y-3 transition-transform group-hover:translate-x-0 group-hover:translate-y-0" />
                
                <div className="w-full h-full overflow-hidden bg-[#131313] relative border border-[#3a494b]">
                  <div className="absolute inset-0 bg-[#00f2ff]/10 z-10 pointer-events-none group-hover:bg-transparent transition-colors duration-500" />
                  <img 
                    src="/trisha.jpg" 
                    alt="sft.Er. Trisha Katre" 
                    className="w-full h-full object-cover transition-all duration-700 hover:scale-110 shadow-[0_0_20px_rgba(0,242,255,0.4)]"
                  />
                  <div className="absolute inset-0 scanline opacity-50" style={{ animationDuration: '3s' }} />
                </div>
              </div>

              <div className="text-center md:text-left flex-1">
                <div className="flex items-center justify-center md:justify-start gap-3 mb-3">
                  <span className="text-[#3a494b] text-[18px] font-bold">///</span>
                  <h2 className="text-[18px] font-bold text-[#e1fdff] tracking-[0.2em] uppercase">SYSTEM_ARCHITECT</h2>
                </div>
                
                <div className="text-[22px] font-bold text-[#e5e2e1] mb-6 uppercase font-['Space_Grotesk'] tracking-wide">
                  SFT.ER. TRISHA KATRE (CSE - CYBER SECURITY) <span className="text-[#00f2ff] animate-pulse">@</span> SATYA AI
                </div>
                
                <p className="text-[#b9cacb] leading-relaxed text-[14px] font-medium mb-8">
                  Pioneer developer and AI cryptographer who constructed Satya AI - <span className="text-[#e1fdff] font-bold">India's foremost deepfake detection matrix</span>. Integrating advanced computer vision heuristics with consensus architecture to counter <span className="text-[#ffb4ab] font-bold">synthetic media injection attacks</span>.
                </p>
                
                <div className="flex flex-wrap justify-center md:justify-start gap-5">
                  <a href="mailto:developer@satya-ai.com">
                    <button className="border border-[#00f2ff] text-[#e1fdff] hover:bg-[#00f2ff] hover:text-[#00363a] bg-[#0e0e0e] h-12 px-8 font-bold tracking-[0.15em] text-[12px] uppercase transition-all flex items-center gap-3 shadow-[0_0_15px_rgba(0,242,255,0.2)] hover:shadow-[0_0_25px_rgba(0,242,255,0.6)]">
                      CONTACT_DEVELOPER <ExternalLink className="w-4 h-4" />
                    </button>
                  </a>
                  <button className="border border-[#3a494b] text-[#e1fdff] hover:bg-[#e1fdff] hover:text-[#00363a] bg-[#0e0e0e] h-12 px-8 font-bold tracking-[0.15em] text-[12px] uppercase transition-colors flex items-center gap-3">
                    LINKEDIN_PROFILE <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </section>

        </main>
      </div>
    </>
  );
}
