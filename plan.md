# Mobile presentation and performance

## Scope
Optimize the existing Three.js canyon racer for phones and tablets while preserving its game loop, visual identity, input behavior, saved settings, and desktop experience. No new gameplay assets or model-generation work is planned.

## Implementation approach
- Keep the Sora/Figtree type system, dark plum panels, warm orange/gold accents, cyan gameplay cues, and existing high-energy racing HUD.
- Make menus and dialogs use the actual visual viewport and safe-area insets; allow vertical menu/modal scrolling on touch devices instead of trapping all page gestures.
- Improve small-screen layout and touch ergonomics: responsive controls, readable labels, minimum 48 CSS-pixel action targets, and separate portrait/landscape HUD/control placement. Keep gyro optional and arrows available.
- Reduce rendering and screen-space effect work on coarse-pointer/mobile devices with conservative device-aware pixel-ratio and UI-particle caps. Preserve the user's quality selection and keep desktop presets intact.
- Reuse the existing renderer, save/settings model, touch controller, HUD, and styles; do not touch deterministic simulation rules or online service behavior.

## Project structure
- `src/engine/renderer.ts`: quality selection, pixel-ratio policy, WebGL renderer and viewports.
- `src/game/bootstrap.ts`: first-run quality and effects-budget wiring.
- `src/ui/touch.ts`: touch steering/actions and pause behavior.
- `src/ui/hud.ts` and `src/ui/templates.ts`: HUD/menu structure.
- `src/styles/main.css`: visual layout, safe-area handling, touch targets, and responsive states.
- `scripts/flow-check.mjs`, tests and `pnpm build`: existing validation path.

## Design direction
**Movement:** retain the project's neon-dusted arcade racing HUD, with mobile-first cockpit ergonomics.

**Core principles:** prioritize the road; make touch controls easy to hit without hiding key HUD; preserve familiar desktop layouts; minimize costly effects on constrained GPUs.

**Color philosophy:** keep the existing plum/sand/orange palette for menus and use cyan, gold and warning red for high-contrast gameplay states.

**Layout paradigm:** edge-anchored thumb zones and safe-area-aware HUD clusters, with compact scrollable menus and dialogs.

**Signature elements:** angular racing telemetry panels; saturated orange primary actions; cyan boost/steering feedback.

**Interaction philosophy:** direct, forgiving touch targets; native vertical scrolling in menus; immediate visual state for held controls.

**Animation:** retain short racing feedback, but reduce decorative motion under `prefers-reduced-motion` and avoid extra continuously animated mobile effects.

**Typography system:** preserve Sora for display/telemetry and Figtree for body/UI; use clamped sizes and avoid mobile text below legible control-label sizes.

**Brand essence:** fast, readable canyon racing built for quick sessions on phone or desktop — energetic, focused, tactile.

**Brand voice:** punchy and action-led. Examples: “Hold to drift. Release to boost.” “Reset to road.”

**Wordmark & logo:** preserve the existing Redline Run wordmark and its warm gradient; no new logo asset is needed.

**Signature brand color:** retain the game's existing orange `#ff6b35`.
