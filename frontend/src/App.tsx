import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SignedIn, SignedOut } from "@clerk/clerk-react";
import DashboardLayout from "./layouts/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Simulation from "./pages/Simulation";
import Evaluate from "./pages/Evaluate";
import Reports from "./pages/Reports";
import Automation from "./pages/Automation";
import APIAccess from "./pages/APIAccess";
import SettingsPage from "./pages/Settings";
import ProjectDetails from "./pages/ProjectDetails";
import MyPlan from "./pages/MyPlan";

import NotFound from "./pages/NotFound";
import LandingPage from "./pages/LandingPage";
import Inspiration from "./pages/Inspiration";
import Community from "./pages/Community";
import TopProject from "./pages/TopProject";
import { SubscriptionProvider } from "./hooks/useSubscription";
import { SubscriptionModal } from "./components/SubscriptionModal";

const queryClient = new QueryClient();

// Set VITE_BYPASS_AUTH=true in .env to skip Clerk and go straight to dashboard
const BYPASS_AUTH = import.meta.env.VITE_BYPASS_AUTH === "true";

const DashboardRoutes = () => (
  <Routes>
    <Route element={<DashboardLayout />}>
      <Route path="/" element={<Dashboard />} />
      <Route path="/projects" element={<Projects />} />
      <Route path="/evaluate" element={<Evaluate />} />
      <Route path="/project/:id" element={<ProjectDetails />} />
      <Route path="/project/:id/:tab" element={<ProjectDetails />} />
      <Route path="/reports" element={<Reports />} />
      <Route path="/automation" element={<Automation />} />
      <Route path="/api" element={<APIAccess />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/inspiration" element={<Inspiration />} />
      <Route path="/community" element={<Community />} />
      <Route path="/top-project" element={<TopProject />} />
      <Route path="/my-plan" element={<MyPlan />} />

    </Route>
    <Route path="*" element={<NotFound />} />
  </Routes>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <SubscriptionProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <SubscriptionModal />
        <BrowserRouter>
          {BYPASS_AUTH ? (
            // ── Auth bypass: always show dashboard (Clerk servers down) ──
            <DashboardRoutes />
          ) : (
            // ── Normal: Clerk-gated routes ──
            <>
              <SignedOut>
                <Routes>
                  <Route path="*" element={<LandingPage />} />
                </Routes>
              </SignedOut>
              <SignedIn>
                <DashboardRoutes />
              </SignedIn>
            </>
          )}
        </BrowserRouter>
      </TooltipProvider>
    </SubscriptionProvider>
  </QueryClientProvider>
);

export default App;
