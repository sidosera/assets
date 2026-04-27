# Repo Workflow

## Canonical Paths

- Repo root: the ancestor three levels above this skill folder
- Template project: `template/`
- Main composition: `template/src/app/App.tsx`
- Shared styling: `template/src/styles/`
- Template guidelines: `template/guidelines/Guidelines.md`
- Bootstrap script: `scripts/new.sh`
- Skill wrapper script: `.codex/skills/graphitti/scripts/create-project.sh`

## Command Patterns

Create a fresh project:

```bash
bash ./.codex/skills/graphitti/scripts/create-project.sh ../customer-graphic customer-graphic
```

Run the canonical template:

```bash
npm --prefix template install
npm --prefix template run dev
```

Build the canonical template:

```bash
npm --prefix template run build
```

## Editing Rules

- New visual request: copy the template first, then work in the copied project.
- Base-template improvement: edit `template/` directly.
- Export workflow change: keep `src/app/App.tsx` and the export controls in sync.
- Brand swap: replace sample palette values, labels, and marks together so the starter never looks partially converted.
