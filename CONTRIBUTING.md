# Contributing to Jhakhas

Thanks for helping. Most useful contributions are small: a song in the wrong tape, a title that reads badly, a new tape idea, or a bug on a particular phone.

## Reporting

- **Bug:** open a [bug report](https://github.com/Abhishek764/jhakhas/issues/new?template=bug_report.yml). Say which page, which device and browser, and what you expected.
- **A vibe or tape idea, or a wrong song:** open a [vibe or tape request](https://github.com/Abhishek764/jhakhas/issues/new?template=vibe_request.yml). A YouTube playlist that captures the mood helps most.
- **Security:** don't open an issue; see [SECURITY.md](SECURITY.md).

## Working on the code

You need Node 22 (see `.nvmrc`).

```bash
npm install
npm run dev          # http://localhost:3000
```

Before opening a pull request, run what CI runs:

```bash
npm run lint
npm run typecheck
npm run build
```

### Changing tapes

Tapes live in `src/data/categories.ts` and are built into `src/data/catalog/` by:

```bash
npm run catalog -- <vibe-slug>             # build missing tapes in one vibe
npm run catalog -- <vibe-slug>/<tape-slug> --force   # rebuild one tape
```

Commit the regenerated JSON with the change that caused it. See "Add or change a vibe" in the [README](README.md) for the fields a tape takes.

### Style

- TypeScript, React Server Components by default; `"use client"` only where a component needs the browser.
- Tailwind v4 utilities; theme colours and faces come from CSS variables set by `ThemeScope`, never literal values in components.
- Every animation needs a `prefers-reduced-motion` fallback and must stay off in lite mode (`html[data-lite]`).
- Keep the low-end path cheap: no new WebGL, blur or always-on animation without a lite-mode fallback.

### Commits and pull requests

- One change per commit, written in the imperative ("Add the Phonk Mode tape", not "added stuff").
- Pull requests target `main`. Vercel posts a preview deployment on every pull request; check it on a phone before asking for review.
- Fill in the pull request template.

## Code of conduct

Be kind and assume good faith. Harassment or personal attacks get a pull request or issue closed and the author blocked.
