# Lessons

_Patterns learned from corrections. Review at session start._

- **Look at the real UI before calling it done.** Build, lint and type check all passed while the whole app rendered in a serif fallback font and several layout bugs were live. Capture screenshots of the production build and inspect them for every UI-heavy change.
- **CSS custom properties resolve where they are declared.** A token on `:root` that references a variable set on `<body>` is invalid at `:root`, and children inherit that invalid value. Put `next/font` variable classes on `<html>`.
- **Compare editor content against normalized output.** Tiptap normalizes on load (TrailingNode, attribute order), so dirty checks must ignore those differences.
- **Scope destructive test locators exactly.** A loose `getByRole(..., { name: /options/ }).first()` hit a sidebar category menu and deleted demo data. Use exact accessible names, and run destructive smoke tests only against seeded demo accounts.
