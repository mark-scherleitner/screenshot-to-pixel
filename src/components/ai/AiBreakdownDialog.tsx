import { useCallback, useEffect, useRef, useState } from "react";
import { ListChecks, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/Button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { AI_SYSTEM_BASE, aiErrorMessage, askGeminiJSON } from "@/lib/ai";
import { NORTH_STARS, type Task } from "@/lib/focus-data";
import { IMAGES } from "@/lib/focus-images";
import { useFocus } from "@/lib/focus-store";
import { closeBreakdown, openAiSettings, useAiConfig, useAiUi } from "./ai-ui";

const SCHEMA = {
  type: "object",
  properties: { steps: { type: "array", items: { type: "string" } } },
  required: ["steps"],
};

export function breakdownPrompt(task: Task): string {
  const star = NORTH_STARS.find((s) => s.id === task.starId);
  const existing = task.checklist.map((s) => `- ${s.done ? "[done] " : ""}${s.label}`);
  return [
    `Task: "${task.title}"`,
    star ? `North Star (long-term goal): "${star.name}"` : "",
    existing.length ? `Existing sub-steps:\n${existing.join("\n")}` : "No sub-steps yet.",
    "",
    "Break this task into 3 to 6 concrete, physical next actions that each take 5 to 25 minutes.",
    "Start each with a verb. The first step must be trivially easy to start. Don't repeat existing",
    'sub-steps. Keep each under 60 characters. Return {"steps": [...]}.',
  ]
    .filter(Boolean)
    .join("\n");
}

type Step = { title: string; selected: boolean };

export function AiBreakdownDialog() {
  const { breakdownTaskId } = useAiUi();
  const { tasks, addSteps } = useFocus();
  const { key } = useAiConfig();
  const task = tasks.find((t) => t.id === breakdownTaskId) ?? null;
  const [steps, setSteps] = useState<Step[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const req = useRef(0);

  const generate = useCallback(async () => {
    if (!task) return;
    const id = ++req.current;
    setLoading(true);
    setError(null);
    try {
      const res = await askGeminiJSON<{ steps?: unknown }>({
        system: AI_SYSTEM_BASE,
        prompt: breakdownPrompt(task),
        schema: SCHEMA,
      });
      if (id !== req.current) return;
      const list = Array.isArray(res.steps)
        ? res.steps.filter((s): s is string => typeof s === "string" && !!s.trim()).slice(0, 6)
        : [];
      if (!list.length) throw new Error("empty");
      setSteps(list.map((title) => ({ title: title.trim(), selected: true })));
    } catch (err) {
      if (id === req.current) setError(aiErrorMessage(err));
    } finally {
      if (id === req.current) setLoading(false);
    }
  }, [task]);

  useEffect(() => {
    if (!breakdownTaskId) {
      req.current++;
      setSteps([]);
      setError(null);
      setLoading(false);
      return;
    }
    if (key) void generate();
  }, [breakdownTaskId, key]); // eslint-disable-line react-hooks/exhaustive-deps

  const chosen = steps.filter((s) => s.selected && s.title.trim());

  return (
    <Dialog open={Boolean(task)} onOpenChange={(o) => !o && closeBreakdown()}>
      <DialogContent className="ai-dialog glass">
        <div className="flex items-center gap-3">
          <img src={IMAGES.aiOrb} alt="" width={44} height={44} className="object-img w-11" />
          <div className="min-w-0">
            <DialogTitle className="t-title">Break it down</DialogTitle>
            <DialogDescription className="t-small c-muted truncate">
              {task?.title}
            </DialogDescription>
          </div>
        </div>

        {!key ? (
          <div className="flex flex-col items-start gap-3">
            <p className="c-muted">Add your free Gemini key to split this task into small steps.</p>
            <Button variant="primary" onClick={openAiSettings}>
              Add your key
            </Button>
          </div>
        ) : loading ? (
          <div className="flex flex-col gap-2" role="status" aria-label="Thinking">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="ai-shimmer" style={{ animationDelay: `${i * 120}ms` }} />
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-start gap-3">
            <p className="ai-error">{error}</p>
            <Button variant="secondary" onClick={() => void generate()}>
              <RefreshCw size={14} /> Try again
            </Button>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {steps.map((step, idx) => (
              <li
                key={idx}
                className={`ai-step task-card px-3 py-2 ${step.selected ? "" : "is-off"}`}
              >
                <input
                  type="checkbox"
                  aria-label={`Include step ${idx + 1}`}
                  checked={step.selected}
                  onChange={() =>
                    setSteps((l) =>
                      l.map((s, i) => (i === idx ? { ...s, selected: !s.selected } : s)),
                    )
                  }
                />
                <input
                  className="ai-input"
                  aria-label={`Step ${idx + 1}`}
                  value={step.title}
                  onChange={(e) =>
                    setSteps((l) =>
                      l.map((s, i) => (i === idx ? { ...s, title: e.target.value } : s)),
                    )
                  }
                />
              </li>
            ))}
          </ul>
        )}

        {key ? (
          <div className="flex justify-end gap-3">
            <Button variant="ghost" disabled={loading} onClick={() => void generate()}>
              {loading ? <Loader2 size={14} className="ai-spin" /> : <RefreshCw size={14} />}
              Regenerate
            </Button>
            <Button
              variant="primary"
              disabled={loading || !chosen.length}
              onClick={() => {
                if (task)
                  addSteps(
                    task.id,
                    chosen.map((s) => s.title),
                  );
                closeBreakdown();
              }}
            >
              <ListChecks size={14} />
              Add {chosen.length || ""} step{chosen.length === 1 ? "" : "s"}
            </Button>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
