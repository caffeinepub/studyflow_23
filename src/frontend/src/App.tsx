import { Toaster } from "@/components/ui/sonner";
import { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import { useActor } from "./hooks/useActor";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import AnalyticsPage from "./pages/AnalyticsPage";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import LogsPage from "./pages/LogsPage";
import SubjectsPage from "./pages/SubjectsPage";

export type Page = "dashboard" | "subjects" | "logs" | "analytics";

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const { actor } = useActor();
  const [page, setPage] = useState<Page>("dashboard");
  const [profileName, setProfileName] = useState<string | null>(null);

  useEffect(() => {
    if (actor && identity) {
      actor
        .getCallerUserProfile()
        .then((p) => {
          setProfileName(p?.name ?? null);
        })
        .catch(() => {});
    }
  }, [actor, identity]);

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!identity) {
    return (
      <>
        <AuthPage />
        <Toaster />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background dark">
      <Navbar page={page} setPage={setPage} profileName={profileName} />
      <main className="pt-14 pb-20">
        {page === "dashboard" && (
          <Dashboard
            profileName={profileName}
            setProfileName={setProfileName}
          />
        )}
        {page === "subjects" && <SubjectsPage />}
        {page === "logs" && <LogsPage />}
        {page === "analytics" && <AnalyticsPage />}
      </main>
      <Toaster />
    </div>
  );
}
