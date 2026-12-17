import "./ai.css";
import { AiBreakdownDialog } from "./AiBreakdownDialog";
import { AiChat } from "./AiChat";
import { AiSettingsDialog } from "./AiSettingsDialog";

/** Everything AI that floats above the pages: settings, Break it down and the coach chat. */
export function AiDialogs() {
  return (
    <>
      <AiSettingsDialog />
      <AiBreakdownDialog />
      <AiChat />
    </>
  );
}
