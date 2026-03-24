import { Button } from "@/components/ui/button";
import { BookOpen, Clock, TrendingUp, Users } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function AuthPage() {
  const { login } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-background dark flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/20 mb-4">
            <BookOpen className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">StudyFlow</h1>
          <p className="text-muted-foreground mt-2">
            Track your study sessions, build streaks, dominate your goals.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          {[
            { icon: Clock, label: "Live Timer" },
            { icon: TrendingUp, label: "Analytics" },
            { icon: BookOpen, label: "Subjects" },
            { icon: Users, label: "Streaks" },
          ].map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-2 bg-card border border-border rounded-xl p-3"
            >
              <Icon className="w-4 h-4 text-primary" />
              <span className="text-sm text-foreground">{label}</span>
            </div>
          ))}
        </div>

        {/* Login */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-foreground mb-1">
            Get Started
          </h2>
          <p className="text-sm text-muted-foreground mb-5">
            Sign in with Internet Identity to start tracking your studies.
          </p>
          <Button
            onClick={login}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-11 text-sm font-semibold"
          >
            Sign in with Internet Identity
          </Button>
          <p className="text-xs text-muted-foreground text-center mt-4">
            Free, secure, no password required.
          </p>
        </div>
      </div>
    </div>
  );
}
