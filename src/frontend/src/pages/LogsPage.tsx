import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Clock, Plus } from "lucide-react";
import { useState } from "react";
import type { StudySession, Subject } from "../backend.d";
import LogSessionModal from "../components/LogSessionModal";
import { useActor } from "../hooks/useActor";

function formatTime(mins: number) {
  if (mins < 60) return `${mins}m`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

function formatDate(ts: bigint) {
  return new Date(Number(ts) * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function LogsPage() {
  const { actor } = useActor();
  const qc = useQueryClient();
  const [showModal, setShowModal] = useState(false);

  const { data: sessions = [] } = useQuery<StudySession[]>({
    queryKey: ["sessions"],
    queryFn: () => actor!.getSessionHistory(),
    enabled: !!actor,
  });

  const { data: subjects = [] } = useQuery<Subject[]>({
    queryKey: ["subjects"],
    queryFn: () => actor!.getSubjects(),
    enabled: !!actor,
  });

  const sorted = [...sessions].sort((a, b) => Number(b.date) - Number(a.date));

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["sessions"] });
    qc.invalidateQueries({ queryKey: ["stats"] });
    qc.invalidateQueries({ queryKey: ["breakdown"] });
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-4">
      <div className="flex items-start justify-between mb-5">
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">
            History
          </p>
          <h1 className="text-xl font-bold text-foreground">Session Logs</h1>
        </div>
        <Button
          type="button"
          data-ocid="logs.open_modal_button"
          onClick={() => setShowModal(true)}
          className="bg-primary text-primary-foreground gap-2 rounded-full"
          size="sm"
        >
          <Plus className="w-4 h-4" /> Log
        </Button>
      </div>

      <Card className="bg-card border-border">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            {sorted.length} Sessions
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          {sorted.length === 0 ? (
            <div
              className="flex flex-col items-center py-12 text-muted-foreground"
              data-ocid="logs.empty_state"
            >
              <Clock className="w-10 h-10 mb-3 opacity-20" />
              <p className="text-sm">No sessions logged yet.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {sorted.map((s, i) => (
                <div
                  key={`${s.subject}-${s.date}-${i}`}
                  data-ocid={`logs.item.${i + 1}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-muted/50 border border-border"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{
                        background:
                          subjects.find((sub) => sub.name === s.subject)
                            ?.color ?? "#FF6B35",
                      }}
                    />
                    <div>
                      <div className="font-medium text-foreground text-sm">
                        {s.subject}
                      </div>
                      {s.notes && (
                        <div className="text-xs text-muted-foreground truncate max-w-[180px]">
                          {s.notes}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className="text-sm font-bold text-primary"
                      style={{ fontFamily: "JetBrains Mono, monospace" }}
                    >
                      {formatTime(Number(s.duration))}
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      {formatDate(s.date)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <LogSessionModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onLogged={refresh}
        subjects={subjects}
      />
    </div>
  );
}
