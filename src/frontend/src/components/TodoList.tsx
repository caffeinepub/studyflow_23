import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CheckSquare, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

interface TodoItem {
  id: string;
  text: string;
  done: boolean;
}

const STORAGE_KEY = "studyflow_todos";

function loadTodos(): TodoItem[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveTodos(items: TodoItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export default function TodoList() {
  const [todos, setTodos] = useState<TodoItem[]>(loadTodos);
  const [input, setInput] = useState("");

  const update = (next: TodoItem[]) => {
    setTodos(next);
    saveTodos(next);
  };

  const add = () => {
    const text = input.trim();
    if (!text) return;
    update([...todos, { id: Date.now().toString(), text, done: false }]);
    setInput("");
  };

  const toggle = (id: string) => {
    update(todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const remove = (id: string) => {
    update(todos.filter((t) => t.id !== id));
  };

  const done = todos.filter((t) => t.done).length;
  const total = todos.length;

  return (
    <Card className="bg-card border-border" data-ocid="todo.card">
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <CheckSquare className="w-3.5 h-3.5 text-primary" />
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
              Tasks
            </p>
          </div>
          {total > 0 && (
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-primary/15 text-primary">
              {done}/{total} done
            </span>
          )}
        </div>

        {/* Input */}
        <div className="flex gap-2 mb-3">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
            placeholder="Add a task..."
            className="bg-muted border-border h-8 text-sm flex-1"
            data-ocid="todo.input"
          />
          <button
            type="button"
            data-ocid="todo.add_button"
            onClick={add}
            disabled={!input.trim()}
            className="w-8 h-8 flex items-center justify-center rounded-md bg-primary text-primary-foreground disabled:opacity-40 hover:bg-primary/90 transition-colors flex-shrink-0"
            aria-label="Add task"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* List */}
        {todos.length === 0 ? (
          <div
            className="text-xs text-muted-foreground text-center py-4"
            data-ocid="todo.empty_state"
          >
            No tasks yet. Add one above!
          </div>
        ) : (
          <ScrollArea className="max-h-52">
            <div className="space-y-1.5 pr-1">
              {todos.slice(0, 8).map((t, i) => (
                <div
                  key={t.id}
                  data-ocid={`todo.item.${i + 1}`}
                  className="flex items-center gap-2 group"
                >
                  {/* Custom orange checkbox */}
                  <button
                    type="button"
                    data-ocid={`todo.checkbox.${i + 1}`}
                    onClick={() => toggle(t.id)}
                    aria-label={t.done ? "Mark incomplete" : "Mark complete"}
                    className="flex-shrink-0"
                  >
                    <span
                      className={`w-4 h-4 rounded border flex items-center justify-center transition-all text-[10px] font-bold ${
                        t.done
                          ? "bg-primary border-primary text-primary-foreground"
                          : "border-border bg-transparent"
                      }`}
                    >
                      {t.done ? "✓" : ""}
                    </span>
                  </button>

                  <span
                    className={`flex-1 text-sm truncate transition-colors ${
                      t.done
                        ? "line-through text-muted-foreground"
                        : "text-foreground"
                    }`}
                  >
                    {t.text}
                  </span>

                  <button
                    type="button"
                    data-ocid={`todo.delete_button.${i + 1}`}
                    onClick={() => remove(t.id)}
                    aria-label="Delete task"
                    className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all flex-shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {todos.length > 8 && (
                <p className="text-[10px] text-muted-foreground text-center pt-1">
                  +{todos.length - 8} more tasks
                </p>
              )}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
