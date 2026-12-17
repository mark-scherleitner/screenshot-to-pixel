import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { INITIAL_SECONDS, INITIAL_TASKS, type StarId, type Task } from "./focus-data";

const STORAGE_KEY = "focus-app-v1";
export const MAX_TODAY = 5;

type Saved = { tasks: Task[]; activeId: string | null; seconds: number };

type FocusStore = {
  tasks: Task[];
  activeId: string | null;
  activeTask: Task | undefined;
  nextTask: Task | undefined;
  seconds: number;
  running: boolean;
  chromeHidden: boolean;
  todayCount: number;
  toggleTask: (id: string) => void;
  toggleStep: (taskId: string, stepId: string) => void;
  startTask: (id: string) => void;
  toggleRunning: () => void;
  completeActive: () => void;
  setChromeHidden: (hidden: boolean) => void;
  /** Adds a task; returns its id. Falls back to the backlog when today is full. */
  addTask: (title: string, starId: StarId, today: boolean) => string;
  addSteps: (taskId: string, labels: string[]) => void;
  setToday: (taskId: string, today: boolean) => boolean;
  deleteTask: (taskId: string) => void;
  resetDemo: () => void;
};

const Ctx = createContext<FocusStore | null>(null);

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;

function loadSaved(): Saved | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Saved>;
    if (!Array.isArray(parsed.tasks)) return null;
    return {
      tasks: parsed.tasks,
      activeId: typeof parsed.activeId === "string" ? parsed.activeId : null,
      seconds: typeof parsed.seconds === "number" ? parsed.seconds : 0,
    };
  } catch {
    return null;
  }
}

export function FocusProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [activeId, setActiveId] = useState<string | null>("t1");
  const [seconds, setSeconds] = useState(INITIAL_SECONDS);
  const [running, setRunning] = useState(false);
  const [chromeHidden, setChromeHidden] = useState(false);
  const loaded = useRef(false);

  // Load saved data after mount (the first render matches the pre-rendered page).
  useEffect(() => {
    const saved = loadSaved();
    if (saved) {
      setTasks(saved.tasks);
      setActiveId(saved.activeId);
      setSeconds(saved.seconds);
    }
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ tasks, activeId, seconds }));
    } catch {
      /* storage full or blocked: keep working in memory */
    }
  }, [tasks, activeId, seconds]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const todayCount = tasks.filter((t) => t.today && !t.done).length;

  const toggleTask = useCallback((id: string) => {
    setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }, []);

  const toggleStep = useCallback((taskId: string, stepId: string) => {
    setTasks((ts) =>
      ts.map((t) =>
        t.id === taskId
          ? {
              ...t,
              checklist: t.checklist.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)),
            }
          : t,
      ),
    );
  }, []);

  const startTask = useCallback(
    (id: string) => {
      if (id !== activeId) {
        setActiveId(id);
        setSeconds(0);
      }
      setRunning(true);
    },
    [activeId],
  );

  const toggleRunning = useCallback(() => setRunning((r) => !r), []);

  const activeTask = tasks.find((t) => t.id === activeId);
  const nextTask = tasks.find((t) => t.today && !t.done && t.id !== activeId);

  const completeActive = useCallback(() => {
    if (!activeId) return;
    setTasks((ts) => ts.map((t) => (t.id === activeId ? { ...t, done: true } : t)));
    setActiveId(nextTask ? nextTask.id : null);
    setSeconds(0);
    setRunning(false);
  }, [activeId, nextTask]);

  const addTask = useCallback((title: string, starId: StarId, today: boolean) => {
    const id = uid();
    const clean = title.trim();
    if (!clean) return id;
    setTasks((ts) => {
      const room = ts.filter((t) => t.today && !t.done).length < MAX_TODAY;
      return [
        ...ts,
        { id, title: clean, starId, today: today && room, done: false, checklist: [] },
      ];
    });
    return id;
  }, []);

  const addSteps = useCallback((taskId: string, labels: string[]) => {
    const clean = labels.map((l) => l.trim()).filter(Boolean);
    if (!clean.length) return;
    setTasks((ts) =>
      ts.map((t) =>
        t.id === taskId
          ? {
              ...t,
              checklist: [
                ...t.checklist,
                ...clean.map((label) => ({ id: uid(), label, done: false })),
              ],
            }
          : t,
      ),
    );
  }, []);

  const setToday = useCallback(
    (taskId: string, today: boolean) => {
      const task = tasks.find((t) => t.id === taskId);
      if (!task) return false;
      if (today && !task.today && todayCount >= MAX_TODAY) return false;
      setTasks((ts) => ts.map((t) => (t.id === taskId ? { ...t, today } : t)));
      return true;
    },
    [tasks, todayCount],
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      setTasks((ts) => ts.filter((t) => t.id !== taskId));
      if (activeId === taskId) {
        setActiveId(null);
        setRunning(false);
        setSeconds(0);
      }
    },
    [activeId],
  );

  const resetDemo = useCallback(() => {
    setTasks(INITIAL_TASKS);
    setActiveId("t1");
    setSeconds(INITIAL_SECONDS);
    setRunning(false);
  }, []);

  const value = useMemo<FocusStore>(
    () => ({
      tasks,
      activeId,
      activeTask,
      nextTask,
      seconds,
      running,
      chromeHidden,
      todayCount,
      toggleTask,
      toggleStep,
      startTask,
      toggleRunning,
      completeActive,
      setChromeHidden,
      addTask,
      addSteps,
      setToday,
      deleteTask,
      resetDemo,
    }),
    [
      tasks,
      activeId,
      activeTask,
      nextTask,
      seconds,
      running,
      chromeHidden,
      todayCount,
      toggleTask,
      toggleStep,
      startTask,
      toggleRunning,
      completeActive,
      addTask,
      addSteps,
      setToday,
      deleteTask,
      resetDemo,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFocus(): FocusStore {
  const v = useContext(Ctx);
  if (!v) throw new Error("useFocus must be used inside FocusProvider");
  return v;
}
