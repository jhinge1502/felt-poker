# v1 Submission — Felt (Poker Learning App)

**GitHub Repo:** https://github.com/jhinge1502/felt-poker

**Vercel URL:** https://site-fn1a1bgt3-jay-hinges-projects.vercel.app

---

## Agent-Generated Summary

This week I built **Felt**, a Texas Hold'em learning app. The core idea: instead of tutorials or books, you learn by playing real hands against an AI opponent while a coach explains every decision in plain language.

**What I built:**
- A full Texas Hold'em game engine from scratch — deck, shuffle, dealing, blinds, full betting rounds (fold/check/call/raise), AI opponent decisions, and showdown evaluation using the `pokersolver` library
- A live stats panel that calculates **pot odds** and **equity %** in real time using a 300-iteration Monte Carlo simulation, so the math is always visible before you act
- A rule-based **AI coach** that fires after every player decision and explains in plain language whether the move was correct — comparing equity against pot odds to determine if the action was +EV or -EV
- A rule-based AI opponent that uses hand strength heuristics and pot odds to make realistic decisions with some randomness to stay unpredictable
- A landing page (Felt branding) and game page with a poker table layout showing player hand, community cards (flop/turn/river), AI hand, and chip stacks

**Tech stack:** Next.js 16 + Tailwind + TypeScript, deployed on Vercel. No auth or database in v1 — focused entirely on getting the core game loop and coaching working end-to-end.
