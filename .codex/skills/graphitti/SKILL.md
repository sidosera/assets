---
name: graphitti
description: Reuse this repository's stored Figma Maker export as a starter for future visual projects. Use when Codex needs to bootstrap a new visual from `template/`, improve the base template itself, update `template/guidelines/Guidelines.md`, or work in the Maker-style React export flow built around `src/app/App.tsx`, Vite, Tailwind, GIF export, and browser video capture. Trigger this skill when the user asks for `graphitti` or wants to create or adapt visuals from the stored repo template.
---

# Graphitti

Resolve the repo root as the ancestor three levels above this skill. The canonical starter app lives in `template/`. Prefer copying that template into a fresh project directory instead of editing the template in place unless the user explicitly wants to improve the base template.

## Quick Start

- Create a new project with `bash ./.codex/skills/graphitti/scripts/create-project.sh <target-dir> [package-name]`.
- Work on the base template with `npm --prefix template install` and `npm --prefix template run dev`.
- Read `../../../template/guidelines/Guidelines.md` before large visual changes.
- Treat `template/src/app/App.tsx` as the primary composition file. The current scene is example content, not a required design.

## Workflow

1. Decide whether the request is for a new visual or for a template improvement.
2. For a new visual, copy the template first and work in the copied project.
3. For a template improvement, edit files inside `template/`.
4. Read the active guidelines file before making broad design changes.
5. Preserve the export shell unless the requested output format changes.

## Basic Actions

### Create A New Visual Project

Run:

```bash
bash ./.codex/skills/graphitti/scripts/create-project.sh ../new-visual new-visual
```

Then:

```bash
cd ../new-visual
npm install
npm run dev
```

### Improve The Canonical Template

- Edit `template/src/app/App.tsx` for composition changes.
- Edit `template/src/styles/` for shared styling changes.
- Edit `template/guidelines/Guidelines.md` when the default rules should change for all future projects.
- Run `npm --prefix template run build` before finishing.

### Build Inside A Copied Project

- Start in `src/app/App.tsx`.
- Keep the export buttons working unless the user wants a different delivery format.
- Replace sample palette values, labels, and brand marks together.
- Keep assets local or inline. Avoid runtime network dependencies.

## References

- Read `references/repo-workflow.md` for exact paths and command patterns.
- Read `../../../template/guidelines/Guidelines.md` for the default design and engineering rules that travel with the template.
