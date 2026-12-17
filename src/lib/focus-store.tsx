import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { INITIAL_SECONDS, INITIAL_TASKS, type Task } from "./focus-data";

type FocusStore = {
  tasks: Task[];
  activeId: string | null;
  activeTask: Task | undefined;
  nextTask: Task | undefined;
  seconds: number;
  running: boolean;
  chromeHidden: boolean;
  toggleTask: (id: string) => void;
  toggleStep: (taskId: string, stepId: string) => void;
  startTask: (id: string) => void;
  toggleRunning: () => void;
  completeActive: () => void;
  setChromeHidden: (hidden: boolean) => void;
};

const Ctx = createContext<FocusStore | null>(null);

export function FocusProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [activeId, setActiveId] = useState<string | null>("t1");
  const [seconds, setSeconds] = useState(INITIAL_SECONDS);
  const [running, setRunning] = useState(false);
  const [chromeHidden, setChromeHidden] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const toggleTask = useCallback((id: string) => {
    setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }, []);

  const toggleStep = useCallback((taskId: string, stepId: string) => {
    setTasks((ts) =>
      ts.map((t) =>
        t.id === taskId
          ? { ...t, checklist: t.checklist.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)) }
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

  const value = useMemo<FocusStore>(
    () => ({
      tasks,
      activeId,
      activeTask,
      nextTask,
      seconds,
      running,
      chromeHidden,
      toggleTask,
      toggleStep,
      startTask,
      toggleRunning,
      completeActive,
      setChromeHidden,
    }),
    [tasks, activeId, activeTask, nextTask, seconds, running, chromeHidden, toggleTask, toggleStep, startTask, toggleRunning, completeActive],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFocus(): FocusStore {
  const v = useContext(Ctx);
  if (!v) throw new Error("useFocus must be used inside FocusProvider");
  return v;
}
