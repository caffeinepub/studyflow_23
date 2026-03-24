import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  CalendarDays,
  Flame,
  Pause,
  Play,
  Plus,
  Square,
  Target,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { StudySession, Subject } from "../backend.d";
import LogSessionModal from "../components/LogSessionModal";
import MotivationalQuote from "../components/MotivationalQuote";
import TodoList from "../components/TodoList";
import { useActor } from "../hooks/useActor";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function formatTimerHMS(secs: number) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

interface DDay {
  id: string;
  name: string;
  date: string;
}

function getDDayDiff(dateStr: string): number {
  const target = new Date(dateStr);
  const now = new Date();
  target.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function loadDDays(): DDay[] {
  try {
    return JSON.parse(localStorage.getItem("studyflow_ddays") || "[]");
  } catch {
    return [];
  }
}

function saveDDays(items: DDay[]) {
  localStorage.setItem("studyflow_ddays", JSON.stringify(items));
}

interface DashboardProps {
  profileName: string | null;
  setProfileName: (name: string) => void;
}

export default function Dashboard({
  profileName,
  setProfileName,
}: DashboardProps) {
  const { actor } = useActor();
  const qc = useQueryClient();

  // Timer state
  const [timerState, setTimerState] = useState<"idle" | "running" | "paused">(
    "idle",
  );
  const [elapsed, setElapsed] = useState(0);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [showLogModal, setShowLogModal] = useState(false);
  const [logDefaultDuration, setLogDefaultDuration] = useState(0);
  const [logDefaultSubject, setLogDefaultSubject] = useState<
    string | undefined
  >(undefined);
  const [showNameModal, setShowNameModal] = useState(false);
  const [nameInput, setNameInput] = useState("");

  // D-Day state
  const [ddays, setDdays] = useState<DDay[]>(loadDDays);
  const [showDDayModal, setShowDDayModal] = useState(false);
  const [ddayName, setDdayName] = useState("");
  const [ddayDate, setDdayDate] = useState("");

  useEffect(() => {
    if (actor && profileName === null) {
      actor
        .getCallerUserProfile()
        .then((p) => {
          if (!p) setShowNameModal(true);
        })
        .catch(() => {});
    }
  }, [actor, profileName]);

  const startTimer = () => {
    setTimerState("running");
    intervalRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
  };

  const pauseTimer = () => {
    setTimerState("paused");
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const stopTimer = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setTimerState("idle");
    const mins = Math.max(1, Math.floor(elapsed / 60));
    setLogDefaultDuration(mins);
    setLogDefaultSubject(selectedSubject ?? undefined);
    setElapsed(0);
    setShowLogModal(true);
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // Data queries
  const { data: stats } = useQuery({
    queryKey: ["stats"],
    queryFn: () => actor!.getStats(),
    enabled: !!actor,
  });

  const { data: subjects = [] } = useQuery<Subject[]>({
    queryKey: ["subjects"],
    queryFn: () => actor!.getSubjects(),
    enabled: !!actor,
  });

  const { data: sessions = [] } = useQuery<StudySession[]>({
    queryKey: ["sessions"],
    queryFn: () => actor!.getSessionHistory(),
    enabled: !!actor,
  });

  const refresh = useCallback(() => {
    qc.invalidateQueries({ queryKey: ["stats"] });
    qc.invalidateQueries({ queryKey: ["sessions"] });
    qc.invalidateQueries({ queryKey: ["breakdown"] });
  }, [qc]);

  // Today's total
  const todayStr = new Date().toDateString();
  const todayMins = sessions
    .filter((s) => new Date(Number(s.date) * 1000).toDateString() === todayStr)
    .reduce((sum, s) => sum + Number(s.duration), 0);

  const todayTotalSecs = todayMins * 60 + (timerState !== "idle" ? elapsed : 0);

  // Circular timer progress — max 2h = 7200s for the ring
  const RING_MAX = 7200;
  const timerProgress = Math.min(elapsed / RING_MAX, 1);
  const RADIUS = 90;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  const dashOffset = CIRCUMFERENCE * (1 - timerProgress);

  // Weekly chart
  const weeklyData = (stats?.weeklyMinutes ?? []).map((m, i) => ({
    day: DAYS[i] ?? DAYS[i % 7],
    hours: Math.round(Number(m) / 6) / 10,
  }));

  // D-Day helpers
  const addDDay = () => {
    if (!ddayName.trim() || !ddayDate) return;
    const updated = [
      ...ddays,
      { id: Date.now().toString(), name: ddayName.trim(), date: ddayDate },
    ];
    setDdays(updated);
    saveDDays(updated);
    setDdayName("");
    setDdayDate("");
    setShowDDayModal(false);
  };

  const removeDDay = (id: string) => {
    const updated = ddays.filter((d) => d.id !== id);
    setDdays(updated);
    saveDDays(updated);
  };

  const saveName = async () => {
    if (!actor || !nameInput.trim()) return;
    await actor.saveCallerUserProfile({ name: nameInput.trim() });
    setProfileName(nameInput.trim());
    setShowNameModal(false);
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  };

  const todayDisplay = formatTimerHMS(todayTotalSecs);
  const streak = Number(stats?.currentStreak ?? 0);

  return (
    <div className="max-w-lg mx-auto px-4 py-4 space-y-4">
      {/* Greeting */}
      <div className="pt-1">
        <p className="text-xs text-muted-foreground">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>
        <h1 className="text-lg font-bold text-foreground">
          {greeting()}
          {profileName ? `, ${profileName}` : ""} 👋
        </h1>
      </div>

      {/* Today Study Card */}
      <Card className="bg-card border-border" data-ocid="dashboard.card">
        <CardContent className="p-4">
          <p className="text-xs text-muted-foreground mb-1">Today</p>
          <p
            className="text-4xl font-bold text-primary tabular-nums tracking-tight"
            style={{ fontFamily: "JetBrains Mono, monospace" }}
          >
            {todayDisplay}
          </p>
          <div className="flex items-center gap-1.5 mt-2">
            <Flame className="w-4 h-4 text-primary" />
            <span className="text-sm text-primary font-semibold">
              {streak} day streak
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Motivational Quote */}
      <MotivationalQuote />

      {/* Subject Chips */}
      <div>
        <p className="text-xs text-muted-foreground mb-2 font-medium">
          SELECT SUBJECT
        </p>
        {subjects.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Add subjects from the Subjects tab first.
          </p>
        ) : (
          <ScrollArea className="w-full">
            <div className="flex gap-2 pb-1">
              {subjects.map((s) => (
                <button
                  type="button"
                  key={s.name}
                  data-ocid="dashboard.tab"
                  onClick={() =>
                    setSelectedSubject(
                      selectedSubject === s.name ? null : s.name,
                    )
                  }
                  className={`flex items-center gap-2 px-3 py-2 rounded-full border text-sm font-medium whitespace-nowrap transition-all ${
                    selectedSubject === s.name
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ background: s.color }}
                  />
                  {s.name}
                </button>
              ))}
            </div>
          </ScrollArea>
        )}
      </div>

      {/* Big Timer Ring */}
      <Card className="bg-card border-border" data-ocid="timer.card">
        <CardContent className="p-6 flex flex-col items-center">
          {/* SVG Ring */}
          <div className="relative w-52 h-52 mb-4">
            <svg
              className="w-full h-full -rotate-90"
              viewBox="0 0 200 200"
              aria-label="Study timer progress ring"
              role="img"
            >
              {/* Track */}
              <circle
                cx="100"
                cy="100"
                r={RADIUS}
                fill="none"
                stroke="oklch(0.16 0.005 240)"
                strokeWidth="10"
              />
              {/* Progress */}
              <circle
                cx="100"
                cy="100"
                r={RADIUS}
                fill="none"
                stroke="#FF6B35"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={dashOffset}
                style={{
                  transition: "stroke-dashoffset 1s linear",
                  filter:
                    timerState === "running"
                      ? "drop-shadow(0 0 6px #FF6B3588)"
                      : "none",
                }}
              />
            </svg>
            {/* Timer text in center */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span
                className="text-3xl font-bold text-foreground tabular-nums"
                style={{ fontFamily: "JetBrains Mono, monospace" }}
              >
                {formatTimerHMS(elapsed)}
              </span>
              <span className="text-xs text-muted-foreground mt-1">
                {timerState === "running" && selectedSubject
                  ? selectedSubject
                  : timerState === "paused"
                    ? "Paused"
                    : timerState === "running"
                      ? "Studying"
                      : "Ready"}
              </span>
            </div>
          </div>

          {/* Timer controls */}
          <div className="flex items-center gap-3">
            {timerState === "idle" ? (
              <Button
                data-ocid="timer.primary_button"
                onClick={startTimer}
                className="bg-primary text-primary-foreground rounded-full px-10 py-3 font-bold text-base gap-2 shadow-glow-sm"
              >
                <Play className="w-5 h-5" />
                Start
              </Button>
            ) : (
              <>
                {timerState === "running" ? (
                  <Button
                    data-ocid="timer.secondary_button"
                    onClick={pauseTimer}
                    variant="outline"
                    className="rounded-full px-7 gap-2 border-border"
                  >
                    <Pause className="w-4 h-4" /> Pause
                  </Button>
                ) : (
                  <Button
                    data-ocid="timer.secondary_button"
                    onClick={startTimer}
                    variant="outline"
                    className="rounded-full px-7 gap-2 border-border"
                  >
                    <Play className="w-4 h-4" /> Resume
                  </Button>
                )}
                <Button
                  data-ocid="timer.delete_button"
                  onClick={stopTimer}
                  className="bg-primary text-primary-foreground rounded-full px-7 gap-2"
                >
                  <Square className="w-4 h-4" /> Stop
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* D-Day Section */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs text-muted-foreground font-medium flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5" />
            D-DAY GOALS
          </p>
          <button
            type="button"
            data-ocid="dday.open_modal_button"
            onClick={() => setShowDDayModal(true)}
            className="text-xs text-primary flex items-center gap-1 hover:opacity-80"
          >
            <Plus className="w-3.5 h-3.5" /> Add Goal
          </button>
        </div>

        {ddays.length === 0 ? (
          <Card className="bg-card border-border">
            <CardContent className="p-4 flex flex-col items-center py-6">
              <CalendarDays className="w-8 h-8 text-muted-foreground opacity-40 mb-2" />
              <p className="text-xs text-muted-foreground">
                No goals yet. Add an exam date!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {ddays.map((d) => {
              const diff = getDDayDiff(d.date);
              return (
                <Card
                  key={d.id}
                  className="bg-card border-border relative group"
                >
                  <CardContent className="p-3">
                    <p className="text-xs text-muted-foreground truncate">
                      {d.name}
                    </p>
                    <p
                      className="text-2xl font-bold text-primary mt-1"
                      style={{ fontFamily: "JetBrains Mono, monospace" }}
                    >
                      {diff === 0
                        ? "D-Day!"
                        : diff > 0
                          ? `D-${diff}`
                          : `D+${Math.abs(diff)}`}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {d.date}
                    </p>
                    <button
                      type="button"
                      data-ocid="dday.delete_button"
                      onClick={() => removeDDay(d.id)}
                      className="absolute top-2 right-2 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-destructive transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Todo List */}
      <TodoList />

      {/* Weekly Chart */}
      <Card className="bg-card border-border">
        <CardContent className="p-4">
          <p className="text-xs text-muted-foreground font-medium mb-3">
            THIS WEEK
          </p>
          <ResponsiveContainer width="100%" height={100}>
            <BarChart data={weeklyData} barSize={18}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.04)"
                vertical={false}
              />
              <XAxis
                dataKey="day"
                tick={{ fill: "oklch(0.55 0.01 240)", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis hide />
              <Tooltip
                contentStyle={{
                  background: "oklch(0.14 0.005 240)",
                  border: "1px solid oklch(0.22 0.008 240)",
                  borderRadius: "8px",
                  color: "oklch(0.96 0.005 240)",
                  fontSize: 12,
                }}
                formatter={(v: number) => [`${v}h`, "Hours"]}
              />
              <Bar dataKey="hours" fill="#FF6B35" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Log quick add */}
      <button
        type="button"
        data-ocid="logs.open_modal_button"
        onClick={() => {
          setLogDefaultDuration(0);
          setLogDefaultSubject(undefined);
          setShowLogModal(true);
        }}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-dashed border-border text-muted-foreground text-sm hover:border-primary/50 hover:text-primary transition-colors"
      >
        <BookOpen className="w-4 h-4" />
        Log a session manually
      </button>

      {/* Log Session Modal */}
      <LogSessionModal
        open={showLogModal}
        onClose={() => setShowLogModal(false)}
        onLogged={refresh}
        defaultDuration={logDefaultDuration}
        defaultSubject={logDefaultSubject}
        subjects={subjects}
      />

      {/* D-Day Modal */}
      <Dialog
        open={showDDayModal}
        onOpenChange={(v) => !v && setShowDDayModal(false)}
      >
        <DialogContent
          className="bg-card border-border text-foreground max-w-sm"
          data-ocid="dday.dialog"
        >
          <DialogHeader>
            <DialogTitle>Add D-Day Goal</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <Label className="text-sm text-muted-foreground mb-1.5 block">
                Exam / Goal Name
              </Label>
              <Input
                value={ddayName}
                onChange={(e) => setDdayName(e.target.value)}
                className="bg-muted border-border"
                placeholder="e.g. JEE Main, NEET..."
                data-ocid="dday.input"
              />
            </div>
            <div>
              <Label className="text-sm text-muted-foreground mb-1.5 block">
                Target Date
              </Label>
              <Input
                type="date"
                value={ddayDate}
                onChange={(e) => setDdayDate(e.target.value)}
                className="bg-muted border-border"
                data-ocid="dday.input"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                className="flex-1"
                onClick={() => setShowDDayModal(false)}
                data-ocid="dday.cancel_button"
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-primary text-primary-foreground"
                onClick={addDDay}
                disabled={!ddayName.trim() || !ddayDate}
                data-ocid="dday.confirm_button"
              >
                Add Goal
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Name setup modal */}
      <Dialog open={showNameModal} onOpenChange={() => {}}>
        <DialogContent
          className="bg-card border-border text-foreground max-w-sm"
          data-ocid="name.dialog"
        >
          <DialogHeader>
            <DialogTitle>What's your name?</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <Label className="text-sm text-muted-foreground mb-1.5 block">
                Your name
              </Label>
              <Input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="bg-muted border-border"
                placeholder="Enter your name"
                data-ocid="name.input"
                onKeyDown={(e) => e.key === "Enter" && saveName()}
              />
            </div>
            <Button
              className="w-full bg-primary text-primary-foreground"
              data-ocid="name.submit_button"
              onClick={saveName}
              disabled={!nameInput.trim()}
            >
              Let's Go! 🔥
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
