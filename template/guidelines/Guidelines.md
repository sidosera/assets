# Visual Template Guidelines

Use this file as the first place for project-specific direction. Keep it short, concrete, and biased toward decisions that affect the final composition.

## Template Contract

- Treat `src/app/App.tsx` as the main composition file unless the scene clearly benefits from extracted helpers.
- Preserve the export shell unless the requested deliverable changes. The template already supports browser-based GIF and WebM export.
- Prefer inline SVG, local assets, and deterministic rendering over runtime network requests.
- If the task is a new visual, copy the template into a fresh project directory instead of rewriting the canonical template in place.

## Layout

- Start from an explicit canvas size and design for that frame first.
- Use flex and grid by default. Use absolute positioning only for layered visual elements, overlays, particles, or deliberate art direction.
- Keep the primary focal area centered and export-safe near the edges.
- Prefer a small number of strong visual moves over many decorative fragments.

## Styling

- Centralize reusable colors, spacing, and timing values near the top of `src/app/App.tsx` or in `src/styles/theme.css` when they become shared tokens.
- Replace sample palette values, labels, and brand marks together so the visual never feels half-converted.
- Use typography intentionally. Avoid default-looking UI chrome unless the prompt explicitly calls for it.
- Keep backgrounds and glows deliberate. Flat fills are fine only when they are part of the intended look.

## Motion

- Keep animations deterministic and export-friendly.
- Prefer transform and opacity animation over layout animation.
- Avoid per-render randomness unless the user explicitly wants generative variation.
- Make loop lengths intentional so exported GIFs and videos feel seamless.

## Workflow

- Update this file before large visual changes when the user provides project-specific constraints.
- Use `npm run dev` during iteration and `npm run build` before handing off template changes.
- Keep comments sparse and high-signal. The code should stay easy to reshape for the next visual.
