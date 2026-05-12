# Project Proposal: Felt

## One-Line Description
A web app for learning Texas Hold'em through real gameplay, an AI coach that explains decisions in plain language, and live multiplayer — built for beginners who are bored of tutorials.

## The Problem
Learning poker is stuck in two broken extremes: YouTube tutorials are too shallow to build real skill, and GTO solvers or poker books are too complex and dry for beginners. There's no single place where you can just play a real hand, get instant coaching on why your decision was good or bad, see the math behind it (pot odds, equity %), and practice with friends. The gap between "I know the rules" and "I actually understand what I'm doing" is where most people quit.

## Why Felt Is Different
Existing poker apps fall into one of three buckets — none of which fully solve the learning problem:

- **Training apps** (GTO Wizard, PokerSnowie) are powerful but built for serious players already fluent in poker theory. They throw equity charts and solver outputs at beginners with no plain-language explanation of what any of it means.
- **Play-money poker sites** (PokerStars Play, World Series of Poker app) let you play but give zero feedback. You can make the same mistake 100 times and never know why it's wrong.
- **AI coach apps** (Poker Coach+) answer questions about poker but don't let you actually play — they're glorified chatbots, not learning environments.

Felt combines all three into one place: you play a real hand, the math is visible as you play, and the moment you make a decision, a plain-language coach explains it in context. It's the only version of this that treats learning and playing as the same activity, not two separate things.

## Target User
A college student or young adult who knows the basic rules of poker but keeps losing to friends because they don't know when to fold, what pot odds mean, or how to size bets. They're not looking for a 3-hour lecture — they want to play, make mistakes, and immediately understand why they were wrong.

## Core Features (v1)
1. **Landing page** — clear value prop ("Learn poker by playing, not watching") with a single "Play" CTA
2. **Auth** — sign up and log in via Clerk so progress and stats persist
3. **Texas Hold'em vs AI** — full playable hand loop against AI opponents: deal, blinds, bet/call/raise/fold, showdown, next hand
4. **AI Coach (Claude API)** — after each key decision, a coach explains in plain English why the move was good or bad, backed by pot odds and equity % data
5. **Live stats panel** — shows pot odds, hand equity %, and pot size during gameplay so the math is always visible

## Tech Stack
- **Frontend:** Next.js (App Router) — consistent with prior coursework, strong ecosystem
- **Styling:** Tailwind CSS — fast, consistent UI without writing custom CSS
- **Database:** Supabase — stores user accounts, game history, and stats; Realtime will power multiplayer in stretch goals
- **Auth:** Clerk — handles login/signup cleanly, integrates well with Next.js
- **APIs:** Claude API (AI coach persona), `pokersolver` npm library (open-source hand evaluator used in production poker games)
- **Deployment:** Vercel
- **MCP Servers:** Supabase MCP (for database management during development)

## Stretch Goals
1. **Live multiplayer** — invite friends to a table (up to 6 players) using Supabase Realtime; real-time game state synced across all clients
2. **Scenario trainer mode** — preset hand situations with multiple-choice decisions and immediate coached feedback, no full game required
3. **Post-hand replay** — replay any hand after it ends with the coach annotating each street
4. **Personal stats dashboard** — win rate, most common mistakes, improvement over time
5. **Friends leaderboard** — see how you stack up against other users on the platform

## Biggest Risk
**Real-time multiplayer game state.** Managing whose turn it is, bet amounts, pot sizes, and card visibility across 6 clients simultaneously is genuinely complex — especially with no prior WebSocket or Realtime experience. Side pots, all-in scenarios, and turn order edge cases in the poker logic itself are also harder than they look. The AI coach is lower risk since Claude handles the heavy lifting, but getting the prompt right to produce consistent, accurate advice will take iteration.

## Week 5 Goal
A fully playable Texas Hold'em hand vs AI opponents — deal, blinds, full betting rounds, showdown, and next hand — with the Claude coach appearing after each player decision, explaining the move in plain language with pot odds and equity % displayed. A user should be able to sit down, play 10 hands, and feel like they learned something.
