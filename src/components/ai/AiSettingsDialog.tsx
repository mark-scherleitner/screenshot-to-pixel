import { useEffect, useState } from "react";
import { Check, Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import { Button } from "@/components/Button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  AI_KEY_URL,
  aiErrorMessage,
  listModels,
  pickDefaultModel,
  setAiConfig,
  testAiConnection,
  type AiModelOption,
} from "@/lib/ai";
import { IMAGES } from "@/lib/focus-images";
import { closeAiSettings, useAiConfig, useAiUi } from "./ai-ui";

type TestState = { status: "idle" | "testing" | "ok" | "error"; message?: string };

export function AiSettingsDialog() {
  const { settingsOpen } = useAiUi();
  const config = useAiConfig();
  const [keyDraft, setKeyDraft] = useState(config.key);
  const [model, setModel] = useState(config.model);
  const [showKey, setShowKey] = useState(false);
  const [models, setModels] = useState<AiModelOption[]>([]);
  const [test, setTest] = useState<TestState>({ status: "idle" });

  useEffect(() => {
    if (!settingsOpen) return;
    setKeyDraft(config.key);
    setModel(config.model);
    setTest({ status: "idle" });
    setShowKey(false);
  }, [settingsOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const key = keyDraft.trim();
    if (!settingsOpen || key.length < 20) {
      setModels([]);
      return;
    }
    let active = true;
    const t = window.setTimeout(() => {
      listModels(key)
        .then((list) => {
          if (!active) return;
          setModels(list);
          setModel((cur) => (list.some((m) => m.id === cur) ? cur : pickDefaultModel(list)));
        })
        .catch(() => active && setModels([]));
    }, 300);
    return () => {
      active = false;
      window.clearTimeout(t);
    };
  }, [keyDraft, settingsOpen]);

  const runTest = async () => {
    setTest({ status: "testing" });
    try {
      await testAiConnection({ key: keyDraft.trim(), model });
      setTest({ status: "ok", message: "Connected. The AI is ready." });
    } catch (err) {
      setTest({ status: "error", message: aiErrorMessage(err) });
    }
  };

  return (
    <Dialog open={settingsOpen} onOpenChange={(o) => !o && closeAiSettings()}>
      <DialogContent className="ai-dialog glass">
        <div className="flex items-center gap-3">
          <img src={IMAGES.aiOrb} alt="" width={44} height={44} className="object-img w-11" />
          <div>
            <DialogTitle className="t-title">AI settings</DialogTitle>
            <DialogDescription className="t-small c-muted">
              Bring your own free Google Gemini key. It stays on this device.
            </DialogDescription>
          </div>
        </div>
        <form
          className="mt-2 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            setAiConfig({ key: keyDraft, model });
            closeAiSettings();
          }}
        >
          <label className="flex flex-col gap-2">
            <span className="t-label c-muted">Gemini API key</span>
            <span className="ai-field well flex items-center gap-2 px-3">
              <input
                type={showKey ? "text" : "password"}
                autoComplete="off"
                spellCheck={false}
                value={keyDraft}
                placeholder="Paste your key"
                className="ai-input"
                onChange={(e) => {
                  setKeyDraft(e.target.value);
                  setTest({ status: "idle" });
                }}
              />
              <button
                type="button"
                className="c-muted"
                aria-label={showKey ? "Hide key" : "Show key"}
                onClick={() => setShowKey((v) => !v)}
              >
                {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </span>
          </label>
          <a
            className="t-small inline-flex items-center gap-2 ai-link"
            href={AI_KEY_URL}
            target="_blank"
            rel="noreferrer"
          >
            <KeyRound size={13} /> Get a free key in Google AI Studio
          </a>
          <label className="flex flex-col gap-2">
            <span className="t-label c-muted">Model</span>
            <span className="ai-field well flex items-center px-3">
              {models.length > 0 ? (
                <select
                  className="ai-input"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                >
                  {models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  className="ai-input"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                />
              )}
            </span>
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="secondary"
              disabled={!keyDraft.trim() || test.status === "testing"}
              onClick={() => void runTest()}
            >
              {test.status === "testing" ? (
                <Loader2 size={14} className="ai-spin" />
              ) : (
                <Check size={14} />
              )}
              Test connection
            </Button>
            {test.message ? (
              <span className={`t-small ai-test is-${test.status}`} role="status">
                {test.message}
              </span>
            ) : null}
          </div>
          <p className="t-small c-muted">
            When you use an AI feature, the relevant task titles, North Star names and review notes
            are sent to Google Gemini. On the free tier Google may use this data to improve its
            products.
          </p>
          <div className="flex justify-end gap-3">
            {config.key ? (
              <Button
                variant="ghost"
                onClick={() => {
                  setAiConfig({ key: "" });
                  setKeyDraft("");
                }}
              >
                Remove key
              </Button>
            ) : null}
            <Button type="submit" variant="primary">
              Save
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
