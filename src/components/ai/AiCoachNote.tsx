import { useState } from "react";
import { Loader2, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/Button";
import { AI_SYSTEM_BASE, aiErrorMessage, askGeminiJSON } from "@/lib/ai";
import { NORTH_STARS } from "@/lib/focus-data";
import { IMAGES } from "@/lib/focus-images";
import { useFocus } from "@/lib/focus-store";
import { openAiSettings, useAiConfig } from "./ai-ui";

const SCHEMA = {
  type: "object",
  properties: { note: { type: "string" }, suggestion: { type: "string" } },
  required: ["note", "suggestion"],
};

export function coachPrompt(args: {
  score: number;
  rating: number | null;
  helped: string[];
  hurt: string[];
  done: string[];
  open: string[];
}): string {
  return [
    `Day score: ${args.score}/100. Self-rating: ${args.rating ?? "not given"}/10.`,
    `North Stars: ${NORTH_STARS.map((s) => s.name).join(", ")}`,
    `Done today: ${args.done.join("; ") || "nothing"}`,
    `Still open: ${args.open.join("; ") || "nothing"}`,
    `What helped: ${args.helped.join(", ") || "-"}. What got in the way: ${args.hurt.join(", ") || "-"}.`,
    "",
    "Write a warm, honest 2-sentence coach note about today (max 220 characters), then suggest ONE",
    'concrete first move for tomorrow as a short task title (max 60 characters). Return {"note", "suggestion"}.',
  ].join("\n");
}

export function AiCoachNote(props: {
  score: number;
  rating: number | null;
  helped: string[];
  hurt: string[];
}) {
  const { tasks, addTask } = useFocus();
  const { key } = useAiConfig();
  const [result, setResult] = useState<{ note: string; suggestion: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  const today = tasks.filter((t) => t.today);
  const run = async () => {
    setLoading(true);
    setError(null);
    setAdded(false);
    try {
      const res = await askGeminiJSON<{ note?: unknown; suggestion?: unknown }>({
        system: AI_SYSTEM_BASE,
        prompt: coachPrompt({
          ...props,
          done: today.filter((t) => t.done).map((t) => t.title),
          open: today.filter((t) => !t.done).map((t) => t.title),
        }),
        schema: SCHEMA,
      });
      setResult({
        note: typeof res.note === "string" ? res.note.trim() : "",
        suggestion: typeof res.suggestion === "string" ? res.suggestion.trim() : "",
      });
    } catch (err) {
      setError(aiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4">
      <img
        src={IMAGES.aiOrb}
        alt=""
        width={56}
        height={56}
        loading="lazy"
        className="object-img w-14"
      />
      <div className="min-w-0">
        <h2 className="t-label c-muted">Coach note</h2>
        {result ? (
          <>
            <p className="mt-1">{result.note}</p>
            {result.suggestion ? (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="chip">Tomorrow: {result.suggestion}</span>
                <Button
                  variant="secondary"
                  disabled={added}
                  onClick={() => {
                    addTask(result.suggestion, 1, false);
                    setAdded(true);
                  }}
                >
                  <Plus size={13} /> {added ? "Added to backlog" : "Add for tomorrow"}
                </Button>
              </div>
            ) : null}
          </>
        ) : (
          <p className="mt-1 c-muted">
            {key
              ? "Get an honest note on today and one first move for tomorrow."
              : "Add your Gemini key for a personal coach note."}
          </p>
        )}
        {error ? <p className="ai-error t-small mt-2">{error}</p> : null}
        <div className="mt-3">
          {key ? (
            <Button variant="ghost" disabled={loading} onClick={() => void run()}>
              {loading ? <Loader2 size={14} className="ai-spin" /> : <Sparkles size={14} />}
              {result ? "Ask again" : "Ask the coach"}
            </Button>
          ) : (
            <Button variant="secondary" onClick={openAiSettings}>
              Add your key
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
