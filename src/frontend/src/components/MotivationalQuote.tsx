import { Card, CardContent } from "@/components/ui/card";
import { RefreshCw } from "lucide-react";
import { useState } from "react";

const QUOTES: { text: string; author: string }[] = [
  {
    text: "Success is the sum of small efforts repeated day in and day out.",
    author: "Robert Collier",
  },
  {
    text: "The secret of getting ahead is getting started.",
    author: "Mark Twain",
  },
  {
    text: "Don't watch the clock; do what it does. Keep going.",
    author: "Sam Levenson",
  },
  {
    text: "Discipline is the bridge between goals and accomplishment.",
    author: "Jim Rohn",
  },
  {
    text: "The harder you work for something, the greater you'll feel when you achieve it.",
    author: "",
  },
  {
    text: "Study hard, for the well is deep and our brains are shallow.",
    author: "Richard Baxter",
  },
  {
    text: "Education is the most powerful weapon which you can use to change the world.",
    author: "Nelson Mandela",
  },
  {
    text: "The beautiful thing about learning is that no one can take it away from you.",
    author: "B.B. King",
  },
  {
    text: "An investment in knowledge pays the best interest.",
    author: "Benjamin Franklin",
  },
  {
    text: "The expert in anything was once a beginner.",
    author: "Helen Hayes",
  },
  {
    text: "Push yourself, because no one else is going to do it for you.",
    author: "",
  },
  { text: "Great things never come from comfort zones.", author: "" },
  { text: "Dream it. Wish it. Do it.", author: "" },
  {
    text: "Success doesn't just find you. You have to go out and get it.",
    author: "",
  },
  {
    text: "The harder the struggle, the more glorious the triumph.",
    author: "",
  },
  { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
  { text: "Don't stop when you're tired. Stop when you're done.", author: "" },
  {
    text: "It always seems impossible until it's done.",
    author: "Nelson Mandela",
  },
  {
    text: "You don't have to be great to start, but you have to start to be great.",
    author: "Zig Ziglar",
  },
  {
    text: "Opportunities don't happen. You create them.",
    author: "Chris Grosser",
  },
  { text: "Fall seven times, stand up eight.", author: "Japanese Proverb" },
  { text: "Be so good they can't ignore you.", author: "Steve Martin" },
  {
    text: "The only way to do great work is to love what you do.",
    author: "Steve Jobs",
  },
];

function getDailyIndex(): number {
  const today = new Date();
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) /
      86400000,
  );
  return dayOfYear % QUOTES.length;
}

export default function MotivationalQuote() {
  const [index, setIndex] = useState(getDailyIndex);

  const shuffle = () => {
    setIndex((prev) => (prev + 1) % QUOTES.length);
  };

  const quote = QUOTES[index];

  return (
    <Card
      className="bg-card border-border border-l-2 border-l-primary relative"
      data-ocid="quote.card"
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <p className="italic text-sm text-foreground/90 leading-relaxed flex-1">
            &ldquo;{quote.text}&rdquo;
          </p>
          <button
            type="button"
            data-ocid="quote.toggle"
            onClick={shuffle}
            className="text-muted-foreground hover:text-primary transition-colors flex-shrink-0 mt-0.5"
            aria-label="Get new quote"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
        {quote.author && (
          <p className="text-xs text-muted-foreground mt-2">— {quote.author}</p>
        )}
      </CardContent>
    </Card>
  );
}
