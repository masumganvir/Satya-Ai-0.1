import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { BarChart3, ScanSearch, MessageSquareWarning, Archive, FileText, Menu, X, BookOpen } from "lucide-react";
import { useState } from "react";
import { UserButton } from "@clerk/clerk-react";
import NeuralNodeLogo from "./NeuralNodeLogo";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { to: "/scanner", label: "Deepfake Scanner", icon: ScanSearch },
  { to: "/analyzer", label: "Chat Analyzer", icon: MessageSquareWarning },
  { to: "/vault", label: "Evidence Vault", icon: Archive },
  { to: "/complaint", label: "Complaint", icon: FileText },
  { to: "/documentation", label: "Documentation", icon: BookOpen },
];

export default function AppNavbar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-foreground/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="transition-all group-hover:scale-105 group-hover:drop-shadow-[0_0_8px_rgba(0,242,255,0.8)]">
              <NeuralNodeLogo size={40} />
            </div>
            <span className="text-lg font-bold text-gradient">Satya AI</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navItems.map(item => {
              const active = location.pathname === item.to;
              return (
                <Link key={item.to} to={item.to} className="relative px-3 py-2 rounded-lg text-sm font-medium transition-colors">
                  {active && (
                    <motion.div layoutId="nav-active" className="absolute inset-0 bg-primary/10 rounded-lg border border-primary/20" />
                  )}
                  <span className={`relative flex items-center gap-1.5 ${active ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <UserButton
              afterSignOutUrl="/"
              appearance={{
                elements: {
                  avatarBox: "w-8 h-8 ring-1 ring-primary/40 hover:ring-primary transition-all",
                  userButtonPopoverCard: "bg-background border border-foreground/10 shadow-2xl",
                  userButtonPopoverActionButton: "text-sm text-foreground hover:bg-primary/10",
                  userButtonPopoverActionButtonText: "font-medium",
                  userButtonPopoverFooter: "hidden",
                }
              }}
            />
            <button className="md:hidden text-foreground" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="md:hidden glass border-t border-foreground/[0.08] p-4 space-y-1">
          {navItems.map(item => (
            <Link key={item.to} to={item.to} onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium ${location.pathname === item.to ? 'bg-primary/10 text-primary' : 'text-muted-foreground'}`}>
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          ))}
        </motion.div>
      )}
    </nav>
  );
}
