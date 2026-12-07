# Liquid Glass AI Kit — AGENTS.md

This repository is a static **Liquid Glass** component kit, designed to be handed directly to an AI coding agent. Before editing any UI, read **[AI-USAGE.md](AI-USAGE.md)**.

- `index.html` is the full 16-component reference page.
- `starter.html` is the tested minimal starting point (glass card, buttons, toast, theme toggle).

## Non-negotiables

- **No build step, no package manager, no external assets.** Open `index.html` directly.
- Keep the CSS order: `tokens.css` → `glass.css` → `layout.css` → `components.css` → `editorial.css`.
- Keep the JS order and location: `spring.js` → `app.js`, at the end of `<body>`.
- Keep `<html data-theme="light|dark" data-glass="clear|tinted|frosted">`, the pre-paint script, the SVG `#lg-refract` filter, and `#toastStack`.
- Stay monochrome. Color is state only: `var(--accent)` (brass), `var(--success)`, `var(--focus)`, `var(--danger)`. Do not add saturated purple/cyan/pink gradients.
- New buttons get directional press feedback automatically (`button`, `.gbtn`, `.nav-cta`). Do not give them CSS `translate` or `scale`; the JS owns those inline properties.
- New `.glass--glow` surfaces inserted at runtime need `LiquidGlass.init(container)` (or `LiquidGlass.initSheen(el)`).
- New `dialog.sheet` elements are auto-initialized when present at load; dynamic ones need `LiquidGlass.initSheet(dialog)` or `LiquidGlass.init(container)`.
- Search, Composer, Segmented, Slider, Dial, Tabs, Player and Pages are demo controllers tied to fixed IDs. See the table in AI-USAGE.md before duplicating them.
- Do not duplicate IDs. Do not copy a second component while keeping the first one's IDs.

## Verify

```bash
node --check js/app.js
node --check js/spring.js
```

Then check in a browser: 0 console errors, 1440/390/320 horizontal overflow = 0, light/dark, reduced motion, hover sheen, button press, sheet Escape/backdrop/drag, toast auto/manual close.

Useful API: `LiquidGlass.setTheme`, `setGlassMode`, `setBlur`, `setKnob`, `toast`, `init`, `initSheen`, `initSheet`, `openSheet`, `closeSheet`.
