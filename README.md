# Popper

Most AIs agree with you. Popper pops your ideas.

## Live

- **Play the game:** https://popper-game.vercel.app
- **Pitch deck:** https://popper-game.vercel.app/pitch.pdf
- **Short pitch:** https://popper-game.vercel.app/pitch-short.pdf

A critical AI sounding board named after Karl Popper and built on his and David Deutsch's ideas. You bring your own problem (type or speak). Popper first
finds your baseline (where you start), reframes broad problems, then runs **problem > conjecture > criticism > new problem**
in the background. Only the creative part is shown: a live tree of thought beside the chat.

- `/` : redirects to `/game` (the Popper card game)
- `/index` : old pitch page (6 slides, arrow keys or scroll, English with French subtitles)
- `/app` : the sounding board. Deep links: `/app#money`, `/app#quantum`. Add `&offline=1` to force the scripted critic.
- `/classic` : the first prototype (fixed demo problems)
- `/api/chat` : serverless function. Claude replies in chat and returns tree operations as JSON. Key stays server-side.

Features: model picker (Claude Sonnet / Opus / Haiku), several saved trees (browser storage), public/private switch per tree
(sharing is stubbed for the MVP), voice input (Chrome, Edge, Safari), EN/FR interface, click a tree node to talk about it.

If no API key is set, or the API is unreachable, a scripted critic takes over for the two demo conversations
("make money", "quantum mechanics") with one-tap suggested replies, so the stage demo never breaks.
The status line under the input says which critic is running.

## Deploy to Vercel
Import the GitHub repo at https://vercel.com/new, add the environment variable `ANTHROPIC_API_KEY`, click Deploy.
Optional: `ANTHROPIC_MODEL` (default `claude-sonnet-5-5`).

## Run locally
```
ANTHROPIC_API_KEY=sk-ant-... node dev-server.js   # http://localhost:3000
```

## Ship clean
API key never reaches the browser, model whitelist, input length limits, per-IP rate limit, strict security headers and CSP (`vercel.json`).
