import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Subject } from "../backend.d";
import { useActor } from "../hooks/useActor";

interface LogSessionModalProps {
  open: boolean;
  onClose: () => void;
  onLogged: () => void;
  defaultDuration?: number;
  defaultSubject?: string;
  subjects: Subject[];
}

export default function LogSessionModal({
  open,
  onClose,
  onLogged,
  defaultDuration = 0,
  defaultSubject,
  subjects,
}: LogSessionModalProps) {
  const { actor } = useActor();
  const [subject, setSubject] = useState(defaultSubject ?? "");
  const [duration, setDuration] = useState(String(defaultDuration || ""));
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setSubject(defaultSubject ?? "");
      setDuration(String(defaultDuration || ""));
      setNotes("");
    }
  }, [open, defaultDuration, defaultSubject]);

  const handleSave = async () => {
    if (!actor || !subject || !duration) return;
    const mins = Number.parseInt(duration);
    if (Number.isNaN(mins) || mins <= 0) {
      toast.error("Enter a valid duration");
      return;
    }
    setSaving(true);
    try {
      await actor.logSession(subject, BigInt(mins), notes || null);
      toast.success("Session logged!");
      onLogged();
      onClose();
    } catch {
      toast.error("Failed to log session");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="bg-card border-border text-foreground max-w-sm"
        data-ocid="logs.modal"
      >
        <DialogHeader>
          <DialogTitle className="text-foreground">
            Log Study Session
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block uppercase tracking-wider">
              Subject
            </Label>
            <Select value={subject} onValueChange={setSubject}>
              <SelectTrigger
                className="bg-muted border-border"
                data-ocid="logs.select"
              >
                <SelectValue placeholder="Select subject" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                {subjects.length === 0 && (
                  <SelectItem value="_none" disabled>
                    No subjects yet – add one first
                  </SelectItem>
                )}
                {subjects.map((s) => (
                  <SelectItem key={s.name} value={s.name}>
                    <span className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ background: s.color }}
                      />
                      {s.name}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block uppercase tracking-wider">
              Duration (minutes)
            </Label>
            <Input
              type="number"
              min={1}
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="bg-muted border-border"
              placeholder="e.g. 60"
              data-ocid="logs.input"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block uppercase tracking-wider">
              Notes (optional)
            </Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="bg-muted border-border resize-none"
              rows={2}
              placeholder="What did you study?"
              data-ocid="logs.textarea"
            />
          </div>
          <div className="flex gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              className="flex-1"
              data-ocid="logs.cancel_button"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="flex-1 bg-primary text-primary-foreground rounded-full"
              data-ocid="logs.submit_button"
              onClick={handleSave}
              disabled={saving || !subject || !duration}
            >
              {saving ? "Saving..." : "Log Session"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
