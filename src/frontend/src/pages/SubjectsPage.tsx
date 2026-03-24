import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Subject } from "../backend.d";
import { useActor } from "../hooks/useActor";

const PRESET_COLORS = [
  "#FF6B35",
  "#FFB347",
  "#FF8C42",
  "#E85D04",
  "#FFCA3A",
  "#22c55e",
  "#14b8a6",
  "#06b6d4",
  "#a855f7",
  "#ec4899",
];

export default function SubjectsPage() {
  const { actor } = useActor();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [saving, setSaving] = useState(false);

  const { data: subjects = [] } = useQuery<Subject[]>({
    queryKey: ["subjects"],
    queryFn: () => actor!.getSubjects(),
    enabled: !!actor,
  });

  const add = async () => {
    if (!actor || !name.trim()) return;
    setSaving(true);
    try {
      await actor.addSubject(name.trim(), color);
      toast.success(`Subject "${name.trim()}" added`);
      setName("");
      qc.invalidateQueries({ queryKey: ["subjects"] });
    } catch {
      toast.error("Failed to add subject");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (subjectName: string) => {
    if (!actor) return;
    try {
      await actor.deleteSubject(subjectName);
      toast.success(`Deleted "${subjectName}"`);
      qc.invalidateQueries({ queryKey: ["subjects"] });
    } catch {
      toast.error("Failed to delete subject");
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-4">
      <div className="mb-5">
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">
          Study Topics
        </p>
        <h1 className="text-xl font-bold text-foreground">Subjects</h1>
      </div>

      {/* Add Subject */}
      <Card className="bg-card border-border mb-4">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Add New Subject
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 px-4 pb-4">
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">
              Subject Name
            </Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-muted border-border"
              placeholder="e.g. Mathematics, Physics..."
              data-ocid="subjects.input"
              onKeyDown={(e) => e.key === "Enter" && add()}
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">
              Color
            </Label>
            <div className="flex gap-2 flex-wrap">
              {PRESET_COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setColor(c)}
                  aria-label={`Select color ${c}`}
                  className={`w-6 h-6 rounded-full transition-transform ${
                    color === c
                      ? "ring-2 ring-primary ring-offset-2 ring-offset-card scale-110"
                      : "hover:scale-105"
                  }`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>
          <Button
            type="button"
            data-ocid="subjects.submit_button"
            onClick={add}
            disabled={saving || !name.trim()}
            className="bg-primary text-primary-foreground gap-2 w-full rounded-full"
          >
            <Plus className="w-4 h-4" />
            {saving ? "Adding..." : "Add Subject"}
          </Button>
        </CardContent>
      </Card>

      {/* Subject List */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Your Subjects ({subjects.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          {subjects.length === 0 ? (
            <div
              className="flex flex-col items-center py-8 text-muted-foreground"
              data-ocid="subjects.empty_state"
            >
              <BookOpen className="w-10 h-10 mb-3 opacity-20" />
              <p className="text-sm">
                No subjects yet. Add your first one above!
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {subjects.map((s, i) => (
                <div
                  key={s.name}
                  data-ocid={`subjects.item.${i + 1}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-muted/50 border border-border hover:border-primary/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="w-3.5 h-3.5 rounded-full"
                      style={{ background: s.color }}
                    />
                    <span className="font-medium text-foreground text-sm">
                      {s.name}
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    data-ocid={`subjects.delete_button.${i + 1}`}
                    onClick={() => remove(s.name)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10 h-7 w-7 p-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
