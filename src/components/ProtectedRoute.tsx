import { useAuth } from "@clerk/clerk-react";
import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isLoaded, isSignedIn } = useAuth();

  // Show nothing while Clerk loads
  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-[#131313] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-[#e1fdff]/20 border-t-[#e1fdff] rounded-full animate-spin" />
          <span className="font-['JetBrains_Mono'] text-[11px] font-bold tracking-[0.2em] text-[#b9cacb] uppercase">
            INITIALIZING_KERNEL...
          </span>
        </div>
      </div>
    );
  }

  // Redirect to sign-in if not authenticated
  if (!isSignedIn) {
    return <Navigate to="/sign-in" replace />;
  }

  return <>{children}</>;
}
