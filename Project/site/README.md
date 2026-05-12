# COURT/91 Prototype

Preliminary website prototype for a premium custom pickleball paddle brand focused on the Indian market.

## Current scope

- branded landing page
- interactive 2D paddle configurator stand-in
- positioning and momentum sections
- roadmap section for next sprint

## Run locally

```bash
npm.cmd run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Project notes

- This app uses Next.js App Router.
- The current paddle preview is intentionally 2D so the project can validate look and interaction before moving to React Three Fiber.
- Backend and market research notes live in the root project `docs/` folder.

## Next recommended build

- wire Supabase
- add waitlist submission
- add gallery page
- protect admin routes with Clerk
- replace the 2D mockup with a polished 3D paddle model
