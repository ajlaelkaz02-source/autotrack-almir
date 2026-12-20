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
- Garage data is read and written only through `src/lib/garage-store.ts`; pure rules live in `src/lib/garage.ts`. The store keeps a guest garage (localStorage) and an account garage (Supabase browser client under RLS) apart and picks one by the signed-in user; it never copies between them. Why: one place decides where data lives.
- Every user-facing string goes through `useI18n()` in `src/lib/i18n.ts` with a Bosnian and an English entry. Why: the app is bilingual.
- Pages that show garage data render inside `AppShell`, which waits for hydration. Why: the data and the session live in the browser and must not be server-rendered.
- Sign-in state lives in `src/lib/auth.ts`: one Supabase auth listener started from `__root.tsx`, read with `useAuth()`. Pages stay public; data access is enforced by RLS. Why: guests use the same pages in demo mode.
