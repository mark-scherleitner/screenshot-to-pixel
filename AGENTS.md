<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Every visual value (colours, shadows, radii, blur, fonts, sizes, motion) is a CSS variable in `:root` of `src/index.css`, and component looks are classes in that same file; components never hard-code them. Why: the file is handed over and copied into another app as the single source of the design.
- `src/styles.css` only imports `src/index.css` and maps its variables onto Tailwind names; use Tailwind utilities for layout only. Why: keeps the handover file self-contained.
- App state is front-end only with demo data in `src/lib/focus-data.ts` and `src/lib/focus-store.tsx`; no backend or sign-in. Why: this project is a design sandbox.
- Every picture the design uses is listed by its brief name in `src/lib/focus-images.ts`; components import from there, never from `src/assets` directly. Why: one place to swap pictures at handover.
