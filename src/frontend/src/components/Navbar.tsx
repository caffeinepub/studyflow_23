import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { BarChart2, BookOpen, Home, List } from "lucide-react";
import type { Page } from "../App";

interface NavbarProps {
  page: Page;
  setPage: (p: Page) => void;
  profileName: string | null;
}

const navItems: { id: Page; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Home", icon: Home },
  { id: "subjects", label: "Subjects", icon: BookOpen },
  { id: "logs", label: "Logs", icon: List },
  { id: "analytics", label: "Stats", icon: BarChart2 },
];

export default function Navbar({ page, setPage, profileName }: NavbarProps) {
  const initials = profileName ? profileName.slice(0, 2).toUpperCase() : "S";

  return (
    <>
      {/* Top header bar */}
      <header className="fixed top-0 left-0 right-0 z-50 h-14 bg-card border-b border-border flex items-center justify-between px-5">
        <span
          className="text-xl font-bold tracking-tight text-primary"
          style={{
            fontFamily: "Satoshi, sans-serif",
            letterSpacing: "-0.02em",
          }}
        >
          열품타
        </span>
        <Avatar className="w-8 h-8">
          <AvatarFallback className="bg-primary/20 text-primary text-xs font-bold">
            {initials}
          </AvatarFallback>
        </Avatar>
      </header>

      {/* Bottom tab bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 h-16 bg-card border-t border-border flex items-center"
        data-ocid="nav.panel"
      >
        {navItems.map(({ id, label, icon: Icon }) => {
          const active = page === id;
          return (
            <button
              type="button"
              key={id}
              data-ocid={`nav.${id}.link`}
              onClick={() => setPage(id)}
              className="flex-1 flex flex-col items-center justify-center gap-0.5 h-full relative"
            >
              <Icon
                className={`w-5 h-5 transition-colors ${
                  active ? "text-primary" : "text-muted-foreground"
                }`}
              />
              <span
                className={`text-[10px] font-medium transition-colors ${
                  active ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {label}
              </span>
              {active && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-primary" />
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}
