# Sobachkin — Digital Career Playground 🐾

An interactive career playground for people with **zero experience** in tech.
One short fictional workday at **Chihuahua Club** (a booking app for dog
owners), guided by Sobachkin — Senior Product Chihuahua.

> **Experience first. Explanation second.**
> The player does a simplified version of the real work first; only afterwards
> does the game explain: *“What you just did is part of the work of a QA
> Engineer.”*

**[Live demo](https://chihuahua-club.vercel.app/)** · [Architecture](#project-structure) · [End-to-end walkthrough](#end-to-end-test)

## The story

A customer, Anna, can't book a grooming appointment for her Chihuahua, Lola.
The player investigates the same incident through five roles:

1. **Technical Support** — talk to Anna, gather the facts (device, date, account).
2. **QA** — reproduce the bug in a live booking sandbox (mobile + Saturday →
   the Book button silently does nothing), then build a structured bug report.
3. **Product / UI Design** — compare three versions of the screen, then improve
   the real one with a constrained design editor (rule-based feedback).
4. **Coding / Design Engineering** — three tiny code changes with instant
   preview: change text, change a property, flip one piece of logic.
5. **QA Automation** — repeat the check manually once, feel the pain
   (20 releases × 30 scenarios = 600 manual checks), then build a visual test
   from blocks, watch it run, and see the Playwright-style code it maps to.

The day ends with Anna's confirmed booking and a reflection profile
(“Sobachkin noticed a few things”) — a mirror, never a career verdict.

## Design constraints (from the MVP spec)

- **No AI / LLM APIs.** Everything is deterministic: predefined dialogue,
  state machines, rule-based validation, scripted progressive hints.
- **No backend, no database, no auth.** Progress persists in `localStorage`.
- **Zero prerequisite knowledge assumed.** One new concept at a time, no harsh
  failure states, hints are never penalized.
- **Ask Sobachkin** is always available: *I don't understand · Give me a hint ·
  What am I doing right now? · Show me the solution.*

## Tech stack

Next.js (App Router) · TypeScript · React · Tailwind CSS · Zustand (with
`persist` → localStorage).

## Running it

```bash
npm ci
npm run dev        # http://localhost:3000
```

Other scripts: `npm run build`, `npm run typecheck`. Node.js 22 is used in CI.

### End-to-end test

`e2e/walkthrough.mjs` plays the entire game with Playwright — every chapter,
including the deliberate wrong turns (unhelpful support actions, a bug report
in the wrong order, a failing design check, broken code, a failing automated
test) — and saves screenshots to `e2e/shots/`.

```bash
npx playwright install chromium
npm run build && npm run start   # in one terminal (serves :3000)
npm run e2e                      # in another
```

## Project structure

```
src/
  app/                    # landing (/) and game (/play)
  components/
    game/                 # shell, Ask Sobachkin, profession reveals, chapters
    sobachkin/            # the SVG chihuahua (6 poses)
    ui/                   # shared primitives
  game/
    engine/               # typed game state + zustand store (persisted)
    content/              # dialogue, hints, profession explanations
  miniapps/
    booking/              # the fictional Chihuahua Club booking app
                          # (reused by QA, design editor, manual test,
                          #  and the automation test runner)
```

Content is data-driven (see `src/game/content/`) so future missions can be
added without rewriting the engine.

## Engineering decisions and limitations

- A deterministic game engine makes feedback reproducible and allows the educational scenarios to be tested without API keys or network calls.
- Shared booking sandbox components allow QA, design, coding and automation chapters to work on the same fictional product.
- Typed state and data-driven dialogue keep content separate from interaction logic.
- The walkthrough covers the happy path, incorrect choices, order changes, form resets and persistence across reloads. CI runs type checking, production build and the walkthrough; screenshots are uploaded as artifacts.
- Browser-local progress is device-specific and can be lost if local storage is cleared. The simulated QA automation is educational, not a general test runner. This is a prototype, not a production booking platform or an LLM application.
- Implementation was assisted by Claude Code; the repository documents the delivered behavior rather than claiming independent manual implementation.
