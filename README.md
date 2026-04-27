# Graphitti

## Layout

- `template/` contains the Vite project that visuals should start from.
- `scripts/new.sh` bootstraps a new project from the template.
- `.codex/skills/graphitti/` contains the repo-local Codex skill `graphitti`, which knows the template path, workflow, and commands.

## Common Flows

Create a fresh project from the template:

```bash
bash ./scripts/new.sh ../launch-graphic launch-graphic
```

Work on the base template itself:

```bash
npm --prefix template install
npm --prefix template run dev
```

The copied project keeps its own `guidelines/Guidelines.md`, export helpers, and starter composition in `src/app/App.tsx`.
