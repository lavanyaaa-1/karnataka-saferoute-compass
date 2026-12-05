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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- No separate Python/FastAPI backend: bundled accident aggregates and scoring run in TanStack Start so no unsupported service is required.
- Risk scoring is a labelled demonstration heuristic; keep `predictRisk`'s input/output shape so a real ML model can replace it without UI changes.
- Leaflet maps load only in the browser via src/components/app/lazy-maps.tsx (Leaflet touches window at import).
- Routes come from the public OSRM demo server with a synthetic fallback shown with a notice when it is unreachable.
- Keep official report aggregates in a source-linked, reconciled snapshot separate from derived severity indices and demonstration scoring; this prevents estimates from being passed off as observed records.
- Map police units at explicitly approximate reference centres, never infer crash proximity or route exposure from them; aggregate geography cannot locate individual accidents.
- Without verified geocoded incident data, route risk is unavailable and route recommendations use distance/time only; this prevents unsupported safety recommendations.
