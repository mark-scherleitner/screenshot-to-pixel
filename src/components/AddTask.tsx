import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "./Button";
import { NORTH_STARS, type StarId } from "@/lib/focus-data";
import { starImage } from "@/lib/focus-images";
import { MAX_TODAY, useFocus } from "@/lib/focus-store";

/** Quick add: a title and a North Star. Goes to today while there is room, otherwise the backlog. */
export function AddTask() {
  const { addTask, todayCount } = useFocus();
  const [title, setTitle] = useState("");
  const [starId, setStarId] = useState<StarId>(1);
  const full = todayCount >= MAX_TODAY;

  return (
    <form
      className="my-3 flex items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim()) return;
        addTask(title, starId, true);
        setTitle("");
      }}
    >
      <span className="well flex min-w-0 flex-1 items-center gap-2 px-3">
        <Plus size={15} className="c-muted shrink-0" />
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={full ? "Today is full: new tasks go to the backlog" : "Add a task for today"}
          aria-label="New task"
          className="min-w-0 flex-1 bg-transparent py-2.5 outline-none"
        />
      </span>
      <div className="flex items-center gap-1" role="radiogroup" aria-label="North Star">
        {NORTH_STARS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={starId === s.id}
            aria-label={s.name}
            title={s.name}
            className={starId === s.id ? "chip is-active px-1.5" : "chip px-1.5"}
            onClick={() => setStarId(s.id)}
          >
            <img src={starImage(s.id)} alt="" width={20} height={20} className="ns-icon" />
          </button>
        ))}
      </div>
      <Button type="submit" variant="primary" disabled={!title.trim()}>
        Add
      </Button>
    </form>
  );
}
