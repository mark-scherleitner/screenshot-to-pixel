import { useEffect, useRef, useState } from "react";
import { ArrowUp, Check, ListPlus, Loader2, Play, Plus, X } from "lucide-react";
import { Button } from "@/components/Button";
import { AI_SYSTEM_BASE, aiErrorMessage, askGeminiJSON } from "@/lib/ai";
import { NORTH_STARS, type StarId, type Task } from "@/lib/focus-data";
import { IMAGES } from "@/lib/focus-images";
import { MAX_TODAY, useFocus } from "@/lib/focus-store";
import { openAiSettings, useAiConfig } from "./ai-ui";

/** An action the assistant proposes; the user applies it with one click. */
export type ChatAction =
  | { type: "add_task"; title: string; starId: StarId; today: boolean }
  | { type: "add_steps"; taskId: string; steps: string[] }
  | { type: "start_task"; taskId: string };

type Message = {
  role: "user" | "model";
  text: string;
  actions?: (ChatAction & { applied?: boolean })[] | undefined;
};

const SCHEMA = {
  type: "object",
  properties: {
    reply: { type: "string" },
    actions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          type: { type: "string", enum: ["add_task", "add_steps", "start_task"] },
          title: { type: "string" },
          starId: { type: "integer" },
          today: { type: "boolean" },
          taskId: { type: "string" },
          steps: { type: "array", items: { type: "string" } },
        },
        required: ["type"],
      },
    },
  },
  required: ["reply"],
};

const SUGGESTIONS = [
  "What should I focus on right now?",
  "I feel stuck on my #1 task",
  "Add a task to prepare for tomorrow",
];

function contextBlock(tasks: Task[]): string {
  const star = (id: StarId) => NORTH_STARS.find((s) => s.id === id)?.name ?? "";
  const line = (t: Task) =>
    `[${t.id}] "${t.title}" (North Star ${t.starId}: ${star(t.starId)})${t.done ? " DONE" : ""}${
      t.checklist.length
        ? ` steps: ${t.checklist.map((s) => `${s.done ? "✓" : "○"} ${s.label}`).join(", ")}`
        : ""
    }`;
  return [
    "CURRENT APP STATE",
    "North Stars: " + NORTH_STARS.map((s) => `${s.id} = ${s.name}`).join(", "),
    `Today (max ${MAX_TODAY} open):`,
    ...tasks.filter((t) => t.today).map(line),
    "Backlog:",
    ...tasks
      .filter((t) => !t.today && !t.done)
      .slice(0, 30)
      .map(line),
  ].join("\n");
}

const CHAT_SYSTEM =
  AI_SYSTEM_BASE +
  " You are chatting inside the app. Reply in 1-4 short sentences, plain text, no markdown. When it" +
  " clearly helps, propose actions the user can apply with one click: add_task (title, starId 1-3," +
  " today true/false), add_steps (taskId from the state, 2-6 short steps), start_task (taskId)." +
  " Use only task ids that appear in the state. Propose at most 3 actions, or none.";

function parseActions(raw: unknown, tasks: Task[]): ChatAction[] {
  if (!Array.isArray(raw)) return [];
  const ids = new Set(tasks.map((t) => t.id));
  const out: ChatAction[] = [];
  type RawAction = {
    type?: unknown;
    title?: unknown;
    starId?: unknown;
    today?: unknown;
    taskId?: unknown;
    steps?: unknown;
  };
  for (const a of raw as RawAction[]) {
    if (a?.type === "add_task" && typeof a.title === "string" && a.title.trim()) {
      const s = Number(a.starId);
      out.push({
        type: "add_task",
        title: a.title.trim(),
        starId: (s === 2 || s === 3 ? s : 1) as StarId,
        today: a.today !== false,
      });
    } else if (a?.type === "add_steps" && typeof a.taskId === "string" && ids.has(a.taskId)) {
      const steps = Array.isArray(a.steps)
        ? a.steps.filter((x): x is string => typeof x === "string" && !!x.trim()).slice(0, 6)
        : [];
      if (steps.length) out.push({ type: "add_steps", taskId: a.taskId, steps });
    } else if (a?.type === "start_task" && typeof a.taskId === "string" && ids.has(a.taskId)) {
      out.push({ type: "start_task", taskId: a.taskId });
    }
  }
  return out.slice(0, 3);
}

export function AiChat() {
  const { tasks, addTask, addSteps, startTask } = useFocus();
  const { key } = useAiConfig();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading, open]);

  const send = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;
    const history = messages.map((m) => ({ role: m.role, text: m.text }));
    setMessages((m) => [...m, { role: "user", text: clean }]);
    setDraft("");
    setLoading(true);
    setError(null);
    try {
      const res = await askGeminiJSON<{ reply?: unknown; actions?: unknown }>({
        system: `${CHAT_SYSTEM}\n\n${contextBlock(tasks)}`,
        prompt: clean,
        history,
        schema: SCHEMA,
      });
      const reply = typeof res.reply === "string" && res.reply.trim() ? res.reply.trim() : "…";
      setMessages((m) => [
        ...m,
        { role: "model", text: reply, actions: parseActions(res.actions, tasks) },
      ]);
    } catch (err) {
      setError(aiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const apply = (msgIdx: number, actIdx: number) => {
    const action = messages[msgIdx]?.actions?.[actIdx];
    if (!action || action.applied) return;
    if (action.type === "add_task") addTask(action.title, action.starId, action.today);
    if (action.type === "add_steps") addSteps(action.taskId, action.steps);
    if (action.type === "start_task") startTask(action.taskId);
    setMessages((ms) =>
      ms.map((m, i) =>
        i === msgIdx
          ? {
              ...m,
              actions: m.actions?.map((a, j) => (j === actIdx ? { ...a, applied: true } : a)),
            }
          : m,
      ),
    );
  };

  const label = (a: ChatAction) => {
    if (a.type === "add_task") return `Add “${a.title}”${a.today ? " to today" : " to backlog"}`;
    const t = tasks.find((x) => x.id === a.taskId)?.title ?? "task";
    if (a.type === "add_steps") return `Add ${a.steps.length} steps to “${t}”`;
    return `Start “${t}”`;
  };
  const icon = (a: ChatAction) =>
    a.type === "add_task" ? (
      <Plus size={13} />
    ) : a.type === "add_steps" ? (
      <ListPlus size={13} />
    ) : (
      <Play size={12} fill="currentColor" />
    );

  return (
    <>
      {!open ? (
        <button
          type="button"
          className="ai-chat-fab"
          aria-label="Open Focus coach chat"
          onClick={() => setOpen(true)}
        >
          <img src={IMAGES.aiOrb} alt="" width={40} height={40} className="object-img" />
          <span className="t-heading">Coach</span>
        </button>
      ) : (
        <section className="ai-chat glass-raised" aria-label="Focus coach chat">
          <header className="flex items-center gap-3 px-4 pt-4 pb-3">
            <img src={IMAGES.aiOrb} alt="" width={34} height={34} className="object-img w-9" />
            <div className="min-w-0 flex-1">
              <p className="t-title">Focus coach</p>
              <p className="t-small c-muted">Knows your tasks and North Stars</p>
            </div>
            <button
              type="button"
              className="c-muted"
              aria-label="Close chat"
              onClick={() => setOpen(false)}
            >
              <X size={16} />
            </button>
          </header>
          <div className="divider" />

          <div ref={listRef} className="ai-chat-list flex flex-col gap-3 px-4 py-3">
            {!key ? (
              <div className="flex flex-col items-start gap-3">
                <p className="c-muted t-small">
                  The coach runs on your own free Gemini key, so there's no subscription.
                </p>
                <Button variant="primary" onClick={openAiSettings}>
                  Add your key
                </Button>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col gap-2">
                <p className="c-muted t-small">Ask anything about your day, or try:</p>
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="chip text-left"
                    onClick={() => void send(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            ) : (
              messages.map((m, i) => (
                <div key={i} className={m.role === "user" ? "ai-msg is-user" : "ai-msg"}>
                  <p>{m.text}</p>
                  {m.actions?.length ? (
                    <div className="mt-2 flex flex-col gap-1">
                      {m.actions.map((a, j) => (
                        <button
                          key={j}
                          type="button"
                          className="chip ai-action"
                          disabled={a.applied}
                          onClick={() => apply(i, j)}
                        >
                          {a.applied ? <Check size={13} /> : icon(a)}
                          <span className="truncate">{label(a)}</span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))
            )}
            {loading ? (
              <div className="ai-msg">
                <Loader2 size={14} className="ai-spin" />
              </div>
            ) : null}
            {error ? <p className="ai-error t-small">{error}</p> : null}
          </div>

          {key ? (
            <form
              className="flex items-center gap-2 p-3"
              onSubmit={(e) => {
                e.preventDefault();
                void send(draft);
              }}
            >
              <span className="well flex flex-1 items-center px-3">
                <input
                  className="ai-input"
                  placeholder="Ask your coach…"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  aria-label="Message"
                />
              </span>
              <Button
                type="submit"
                variant="primary"
                shape="round-sm"
                aria-label="Send"
                disabled={!draft.trim() || loading}
              >
                <ArrowUp size={15} />
              </Button>
            </form>
          ) : null}
        </section>
      )}
    </>
  );
}
