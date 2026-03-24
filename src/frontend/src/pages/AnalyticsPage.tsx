import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Subject } from "../backend.d";
import { useActor } from "../hooks/useActor";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const CHART_COLORS = [
  "#FF6B35",
  "#FFB347",
  "#FF8C42",
  "#E85D04",
  "#FFCA3A",
  "#22c55e",
  "#06b6d4",
];

function formatTime(mins: number) {
  if (mins < 60) return `${mins}m`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

export default function AnalyticsPage() {
  const { actor } = useActor();

  const { data: stats } = useQuery({
    queryKey: ["stats"],
    queryFn: () => actor!.getStats(),
    enabled: !!actor,
  });

  const { data: breakdown = [] } = useQuery({
    queryKey: ["breakdown"],
    queryFn: () => actor!.getSubjectBreakdown(),
    enabled: !!actor,
  });

  const { data: subjects = [] } = useQuery<Subject[]>({
    queryKey: ["subjects"],
    queryFn: () => actor!.getSubjects(),
    enabled: !!actor,
  });

  const weeklyData = (stats?.weeklyMinutes ?? []).map((m, i) => ({
    day: DAYS[i] ?? `D${i + 1}`,
    hours: Math.round(Number(m) / 6) / 10,
  }));

  const pieData = breakdown.map((b, i) => ({
    name: b.subject,
    value: Number(b.totalMinutes),
    color:
      subjects.find((s) => s.name === b.subject)?.color ??
      CHART_COLORS[i % CHART_COLORS.length],
  }));

  const totalMins = Number(stats?.allTimeMinutes ?? 0);
  const streak = Number(stats?.currentStreak ?? 0);

  const tooltipStyle = {
    background: "oklch(0.14 0.005 240)",
    border: "1px solid oklch(0.22 0.008 240)",
    borderRadius: "8px",
    color: "oklch(0.96 0.005 240)",
    fontSize: 12,
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-4 space-y-4">
      <div className="mb-2">
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">
          Insights
        </p>
        <h1 className="text-xl font-bold text-foreground">Analytics</h1>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: "Total Study Time", value: formatTime(totalMins) },
          { label: "Current Streak", value: `${streak} days` },
          {
            label: "Today",
            value: formatTime(Number(stats?.todayMinutes ?? 0)),
          },
          { label: "Subjects", value: String(subjects.length) },
        ].map(({ label, value }) => (
          <Card key={label} className="bg-card border-border">
            <CardContent className="p-3">
              <div className="text-[10px] text-muted-foreground mb-1 uppercase tracking-wider">
                {label}
              </div>
              <div
                className="text-2xl font-bold text-foreground"
                style={{ fontFamily: "JetBrains Mono, monospace" }}
              >
                {value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Weekly Bar Chart */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-1 pt-4 px-4">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Weekly Study Hours
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={weeklyData} barSize={20}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.04)"
                vertical={false}
              />
              <XAxis
                dataKey="day"
                tick={{ fill: "oklch(0.55 0.01 240)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "oklch(0.55 0.01 240)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(v: number) => [`${v}h`, "Hours"]}
              />
              <Bar dataKey="hours" fill="#FF6B35" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Subject Distribution */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-1 pt-4 px-4">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Subject Distribution
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          {pieData.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
              No data yet
            </div>
          ) : (
            <div className="flex items-center gap-4 flex-wrap">
              <ResponsiveContainer width={140} height={140}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    innerRadius={35}
                    outerRadius={60}
                    paddingAngle={3}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {pieData.map((entry) => {
                  const total = pieData.reduce((s, e) => s + e.value, 0);
                  return (
                    <div
                      key={entry.name}
                      className="flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ background: entry.color }}
                        />
                        <span className="text-xs text-foreground truncate">
                          {entry.name}
                        </span>
                      </div>
                      <span className="text-xs font-medium text-muted-foreground">
                        {total > 0
                          ? `${Math.round((entry.value / total) * 100)}%`
                          : "0%"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Time per Subject progress bars */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-1 pt-4 px-4">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Time per Subject
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          {breakdown.length === 0 ? (
            <div className="text-sm text-muted-foreground py-4">
              No sessions logged yet.
            </div>
          ) : (
            <div className="space-y-3">
              {[...breakdown]
                .sort((a, b) => Number(b.totalMinutes) - Number(a.totalMinutes))
                .map((b) => {
                  const subjectColor =
                    subjects.find((s) => s.name === b.subject)?.color ??
                    "#FF6B35";
                  const pct =
                    totalMins > 0
                      ? (Number(b.totalMinutes) / totalMins) * 100
                      : 0;
                  return (
                    <div key={b.subject}>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ background: subjectColor }}
                          />
                          <span className="text-sm font-medium text-foreground">
                            {b.subject}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {formatTime(Number(b.totalMinutes))}
                        </span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, background: subjectColor }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
