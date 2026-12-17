import { useState } from "react";
import { Check, Loader2, Play, RefreshCw } from "lucide-react";
import { Button } from "@/components/Button";
import { AI_SYSTEM_BASE, aiErrorMessage, askGeminiJSON } from "@/lib/ai";
import { NORTH_STARS, type Task } from "@/lib/focus-data";
import { IMAGES, starImage } from "@/lib/focus-images";
import { MAX_TODAY, useFocus } from "@/lib/focus-store";
import { openAiSettings, useAiConfig } from "./ai-ui";

type Pick = { taskId: string; reason: string };
type Plan = { summary: string; picks: Pick[]; firstMoveId: string | null };

const SCHEMA = {
  type: "object",
  properties: {
    summary: { type: "string" },
    picks: {
      type: "array",
      items: {
        type: "object",
        properties: { id: { type: "string" }, reason: { type: "string" } },
        required: ["id", "reason"],
      },
    },
    firstMove: { type: "string" },
  },
  required: ["summary", "picks", "firstMove"],
};

export function planDayPrompt(tasks: Task[]): { prompt: string; idMap: Map<string, string> } {
  const idMap = new Map<string, string>();
  const open = tasks.filter((t) => !t.done);
  const line = (t: Task) => {
    const short = `t${idMap.size + 1}`;
    idMap.set(short, t.id);
    const star = NORTH_STARS.find((s) => s.id === t.starId)?.name ?? "No North Star";
    const steps = t.checklist.length
      ? ` (${t.checklist.filter((s) => s.done).length}/${t.checklist.length} steps)`
      : "";
    return `${short}: "${t.title}" (North Star: ${star})${steps}`;
  };
  const today = open.filter((t) => t.today);
  const backlog = open.filter((t) => !t.today).slice(0, 30);
  const prompt = [
    "North Stars:",
    ...NORTH_STARS.map((s) => `${s.id}. ${s.name}`),
    "",
    `Already on today (${today.length}/${MAX_TODAY}):`,
    ...(today.length ? today.map(line) : ["(none)"]),
    "",
    "Backlog:",
    ...(backlog.length ? backlog.map(line) : ["(none)"]),
    "",
    `Pick the best set of at most ${MAX_TODAY} tasks for today from the lists above (keep good ones`,
    "already on today). Balance the North Stars, prefer tasks with momentum, keep it realistic.",
    "Give each pick a one-line reason under 80 characters. Choose one pick as the #1 first move:",
    "important and easy to start. Write a one-sentence summary. Only use ids from the lists.",
    'Return {"summary", "picks": [{"id", "reason"}], "firstMove": id}.',
  ].join("\n");
  return { prompt, idMap };
}

export function parsePlan(raw: unknown, idMap: Map<string, string>): Plan {
  const r = (raw ?? {}) as { summary?: unknown; picks?: unknown; firstMove?: unknown };
  const seen = new Set<string>();
  const picks: Pick[] = [];
  if (Array.isArray(r.picks)) {
    for (const p of r.picks as { id?: unknown; reason?: unknown }[]) {
      const real = typeof p?.id === "string" ? idMap.get(p.id.trim()) : undefined;
      if (!real || seen.has(real)) continue;
      seen.add(real);
      picks.push({ taskId: real, reason: typeof p.reason === "string" ? p.reason.trim() : "" });
      if (picks.length >= MAX_TODAY) break;
    }
  }
  const fm = typeof r.firstMove === "string" ? idMap.get(r.firstMove.trim()) : undefined;
  return {
    summary: typeof r.summary === "string" ? r.summary.trim() : "",
    picks,
    firstMoveId: fm && seen.has(fm) ? fm : (picks[0]?.taskId ?? null),
  };
}

export function PlanMyDay() {
  const { tasks, setToday, startTask, todayCount } = useFocus();
  const { key } = useAiConfig();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    setLoading(true);
    setError(null);
    try {
      const { prompt, idMap } = planDayPrompt(tasks);
      const raw = await askGeminiJSON<unknown>({
        system: AI_SYSTEM_BASE,
        prompt,
        schema: SCHEMA,
        temperature: 0.5,
      });
      const next = parsePlan(raw, idMap);
      if (!next.picks.length) throw new Error("empty");
      setPlan(next);
    } catch (err) {
      setError(aiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const byId = (id: string) => tasks.find((t) => t.id === id);

  const acceptAll = () => {
    if (!plan) return;
    let room = MAX_TODAY - todayCount;
    for (const p of plan.picks) {
      const t = byId(p.taskId);
      if (!t || t.done || t.today || room <= 0) continue;
      if (setToday(t.id, true)) room--;
    }
  };

  return (
    <section className="panel flex flex-col gap-4 p-5" aria-label="Plan my day">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
        <img
          src={IMAGES.aiOrb}
          alt=""
          width={64}
          height={64}
          loading="lazy"
          className="object-img w-16"
        />
        <div className="min-w-0">
          <h2 className="t-title">Plan my day</h2>
          <p className="t-small c-muted mt-1">
            {plan?.summary ||
              (key
                ? "Let the AI line up today's tasks around your North Stars."
                : "Bring your own free Gemini key to get a daily plan.")}
          </p>
        </div>
      </div>

      {error ? <p className="ai-error t-small">{error}</p> : null}
      {loading && !plan ? (
        <div className="flex flex-col gap-2" role="status" aria-label="Thinking">
          {[0, 1, 2].map((i) => (
            <span key={i} className="ai-shimmer" style={{ animationDelay: `${i * 120}ms` }} />
          ))}
        </div>
      ) : null}

      {plan ? (
        <ol className="flex flex-col gap-2">
          {plan.picks.map((p, idx) => {
            const t = byId(p.taskId);
            if (!t) return null;
            const isFirst = p.taskId === plan.firstMoveId;
            return (
              <li
                key={p.taskId}
                className="ai-plan-item well grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-3 py-2"
              >
                <span className={isFirst ? "signal-marker t-label tnum" : "t-label c-muted tnum"}>
                  {isFirst ? "#1" : idx + 1}
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-2">
                    <img
                      src={starImage(t.starId)}
                      alt=""
                      width={16}
                      height={16}
                      className="ns-icon"
                    />
                    <span className="t-heading truncate">{t.title}</span>
                  </span>
                  {p.reason ? <span className="t-small c-muted block">{p.reason}</span> : null}
                </span>
                {t.done ? (
                  <span className="t-small c-muted">Done</span>
                ) : t.today ? (
                  <span className="t-small c-muted inline-flex items-center gap-1">
                    <Check size={12} /> Today
                  </span>
                ) : (
                  <Button
                    variant="ghost"
                    disabled={todayCount >= MAX_TODAY}
                    onClick={() => setToday(t.id, true)}
                  >
                    + Today
                  </Button>
                )}
              </li>
            );
          })}
        </ol>
      ) : null}

      {!key ? (
        <Button variant="secondary" onClick={openAiSettings}>
          Add your key
        </Button>
      ) : plan ? (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={acceptAll}>
            <Check size={14} /> Accept plan
          </Button>
          {plan.firstMoveId && !byId(plan.firstMoveId)?.done ? (
            <Button
              variant="signal"
              onClick={() => {
                const t = byId(plan.firstMoveId ?? "");
                if (!t) return;
                if (!t.today) setToday(t.id, true);
                startTask(t.id);
              }}
            >
              <Play size={13} fill="currentColor" /> Start first move
            </Button>
          ) : null}
          <Button variant="ghost" disabled={loading} onClick={() => void run()}>
            {loading ? <Loader2 size={14} className="ai-spin" /> : <RefreshCw size={14} />}
            Re-plan
          </Button>
        </div>
      ) : (
        <Button variant="secondary" disabled={loading} onClick={() => void run()}>
          {loading ? <Loader2 size={14} className="ai-spin" /> : null}
          Plan my day
        </Button>
      )}
    </section>
  );
}
