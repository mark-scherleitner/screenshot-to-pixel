import { Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { IMAGES } from "@/lib/focus-images";
import { useFocus } from "@/lib/focus-store";
import { openAiSettings, useAiConfig } from "./ai/ai-ui";

const TABS = [
  { to: "/", label: "Today" },
  { to: "/focus", label: "Focus" },
  { to: "/plan", label: "Plan" },
  { to: "/quests", label: "North Stars" },
  { to: "/review", label: "Review" },
] as const;

export function TopBar() {
  const { chromeHidden } = useFocus();
  const { key } = useAiConfig();
  return (
    <header className={cn("fade-chrome sticky top-0 z-20 px-4 pt-4", chromeHidden && "is-hidden")}>
      <div className="topbar mx-auto grid max-w-6xl grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 px-4 py-2">
        <Link to="/" className="flex items-center gap-2 pr-2">
          <img src={IMAGES.icon} alt="" width={26} height={26} className="logo" />
          <span className="wordmark">Focus</span>
        </Link>

        <nav
          aria-label="Main"
          className="flex min-w-0 items-center gap-1 overflow-x-auto sm:justify-center"
        >
          {TABS.map((t) => (
            <Link
              key={t.to}
              to={t.to}
              className="nav-tab"
              activeProps={{ className: "is-active" }}
              activeOptions={{ exact: true, includeSearch: false }}
            >
              {t.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          className="btn btn-secondary ai-header-btn"
          aria-label={key ? "AI settings (connected)" : "Set up AI"}
          title={key ? "AI connected" : "Add your free Gemini key"}
          onClick={openAiSettings}
        >
          <img src={IMAGES.aiOrb} alt="" width={22} height={22} />
          <span className="hidden sm:inline">{key ? "AI on" : "Add AI"}</span>
        </button>

        <button type="button" className="btn btn-secondary" aria-label="Search">
          <Search size={14} />
          <span className="kbd hidden sm:inline">Ctrl K</span>
        </button>
      </div>
    </header>
  );
}
