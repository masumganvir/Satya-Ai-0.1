import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import LandingPage from "./pages/LandingPage";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import Dashboard from "./pages/Dashboard";
import DeepfakeScanner from "./pages/DeepfakeScanner";
import ChatAnalyzer from "./pages/ChatAnalyzer";
import EvidenceVault from "./pages/EvidenceVault";
import ComplaintGenerator from "./pages/ComplaintGenerator";
import ScanResult from "./pages/ScanResult";
import Documentation from "./pages/Documentation";
import DocViewer from "./pages/DocViewer";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/sign-in/*" element={<SignInPage />} />
          <Route path="/sign-up/*" element={<SignUpPage />} />

          {/* Protected routes — require sign-in */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/scanner" element={<ProtectedRoute><DeepfakeScanner /></ProtectedRoute>} />
          <Route path="/analyzer" element={<ProtectedRoute><ChatAnalyzer /></ProtectedRoute>} />
          <Route path="/vault" element={<ProtectedRoute><EvidenceVault /></ProtectedRoute>} />
          <Route path="/complaint" element={<ProtectedRoute><ComplaintGenerator /></ProtectedRoute>} />
          <Route path="/scan-result" element={<ProtectedRoute><ScanResult /></ProtectedRoute>} />
          <Route path="/documentation" element={<ProtectedRoute><Documentation /></ProtectedRoute>} />
          <Route path="/documentation/:docId" element={<ProtectedRoute><DocViewer /></ProtectedRoute>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

