# Woodlabs-xyz

A minimal, premium-quality, fully responsive Web3 / GameFi launchpad UI — an ETH meme launchpad fused with a Reddit-style community forum and a competitive "Cult" PvP GameFi layer.

Built as a dependency-free, static single-page application: vanilla HTML, CSS and JavaScript. No build step, no framework, no bundler. Open `index.html` and it runs.

> This is a **front-end UI / demo data layer**. Wallet connection, token deployment, voting, and battles are simulated client-side (see [Mock data & demo behavior](#mock-data--demo-behavior)) so the project is safe to run, fork, and present without any live chain integration.

---

## Live preview

Open `index.html` directly in a browser, or serve the folder statically (recommended so relative fetches/fonts behave consistently):

```bash
# any static file server works, e.g.:
npx serve .
# or
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

---

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Markup | Semantic HTML5 | No framework overhead, fast first paint |
| Styling | Hand-written CSS with custom properties (design tokens) | Full control over the black / lime / gold / blue identity, small payload |
| Behavior | Vanilla JS (ES2017+, no dependencies) | Hash-based routing + component renderers, easy to read and extend |
| Fonts | Space Grotesk (display), Inter (body), IBM Plex Mono (data/tickers) via Google Fonts | Distinct from generic crypto-template type pairings |
| Data | `js/data.js` mock dataset | Swap-in point for a real API / subgraph / indexer |

No React, no Tailwind, no build pipeline — intentionally, so the repo is trivial to audit, host, and hand off.

---

## Project structure

```
woodlabs-xyz/
├── index.html          # All views (Home, Launchpad, Leaderboard, Cult/PvP, Forum, Profile), nav, modals/sheets
├── css/
│   └── style.css        # Design tokens, layout, responsive breakpoints (mobile-first)
├── js/
│   ├── data.js           # Mock dataset: tokens, users, cults, battles, posts, comments, profile
│   └── app.js            # Routing, rendering, interactivity (voting, filters, sheets, toasts)
├── assets/                # Reserved for static assets (currently avatars/token art load from a placeholder CDN)
├── README.md
└── .gitignore
```

Everything runs from `index.html` — sections are toggled via `data-view` attributes and a lightweight hash router in `app.js`, so it behaves like a single-page app without any routing library.

---

## Design system

Design brief was explicit about the visual identity, so the tokens in `css/style.css` follow it directly:

- **Background** — near-black (`#08090a` / `#0f1113` panels)
- **Primary accent** — vivid lime green (`#baff2e`) for status, progress, active states
- **Secondary accent** — metallic gold (`#cda135`) for borders, prestige elements (top-3 leaderboard, Cult battle cards)
- **Primary action** — electric/royal blue (`#3f5bfd`) reserved for primary CTA buttons only
- **Type** — Space Grotesk for display headings, Inter for body copy, IBM Plex Mono for tickers/XP/stat figures

Signature element: a live-scrolling meme-token ticker tape beneath the hero, and gold-bordered "prestige" treatment on Cult battle cards and top-3 leaderboard slots — reinforcing the underground-but-competitive tone without leaning on generic gradients or crypto-casino styling.

---

## Views

- **Home** — hero, live ticker, trending launches, live Cult battles, community discussions, leaderboard preview, featured creators, CTA band
- **Launchpad (Explore)** — filterable token grid (Featured / Trending / New / Ending soon / Recently launched), token detail sheet, "Launch Token" flow
- **Leaderboard** — sortable by XP / Reputation / PvP wins / Cult score / Contribution; gold-treated top 3; responsive table → card transformation
- **Cult / PvP** — active + upcoming battles, Cult leaderboard, Join/Create Cult actions
- **Forum** — Reddit-inspired post feed with upvote/downvote, category chips, comment bottom sheet, sidebar with token communities + rules (desktop only; collapses on mobile)
- **Profile** — stats, PvP record, achievements/badges, token launches, forum activity, social links (X / Telegram / Discord)

## Responsive behavior

Built mobile-first with breakpoints at `768px` (tablet-ish adjustments embedded per component) and `1080px` (desktop):

- Mobile: compact top bar, hamburger drawer, bottom tab bar (`Home · Launch · Cult · Forum · Profile`), full-width stacked cards, bottom sheets for search / auth / token detail / comments
- Tablet: 2-column grids for token cards and leaderboard top-3
- Desktop: full nav bar, 3-column token grid, leaderboard table (mobile keeps the card variant), sticky forum sidebar

The leaderboard renders **both** a `<table>` (desktop, `min-width: 860px`) and a card list (mobile) from the same data — only one is visible at a time via CSS, avoiding duplicated horizontal-scroll tables on small screens.

## Accessibility notes

- Skip-to-content link, visible focus states (`:focus-visible`), `aria-label`/`aria-modal` on drawers and sheets
- `prefers-reduced-motion` disables the ticker animation, shimmer skeletons, and transitions
- Touch targets sized ≥44px on interactive controls per mobile guidance

## Mock data & demo behavior

`js/data.js` is a self-contained mock dataset (tokens, users, cults, battles, forum posts/comments, one profile). `js/app.js` reads from it and simulates:

- Wallet/Google auth (shows a toast, does not call any wallet SDK)
- Upvote/downvote toggling (local state only)
- Token launch + "ape in" flow (toast confirmation, no transaction)
- Loading skeletons on first render of a view

**To connect real data:** replace the `WL_DATA` object in `js/data.js` with fetch calls (REST/subgraph) inside an `async` init, and swap the auth handlers in `app.js` (`#connectWalletBtn`, `.auth-option` listeners) for MetaMask (`window.ethereum`), Phantom (`window.solana` / `window.phantom`), and a Google OAuth flow.

---

## Monetization

A flat **2% platform fee** applies to the two money-moving actions in the UI:

- **Launching a token** — 2% of the initial liquidity you provide
- **Ape in (buying)** — 2% of the amount you spend

That's it — no tiered pricing, no hidden spread, no subscription. The fee is computed live and shown as a plain breakdown (amount / fee / net) before the person confirms, in both the Launch and Ape-in sheets (`js/app.js` → `feeBreakdown()`), and disclosed up front on the Launchpad page itself rather than buried in a terms page. The rate lives in one place:

```js
// js/app.js
const PLATFORM_FEE_RATE = 0.02;
```

This is UI-level only, same as the rest of the trading flow — it computes and displays the fee but doesn't move real funds. To make it real:

- **On-chain**: take the fee in the bonding-curve/AMM contract itself (e.g. route 2% of ETH in on buy/launch to a treasury address before the rest hits the pool), so it can't be bypassed by calling the contract directly instead of the UI.
- **Off-chain settlement**: if launches/trades go through a backend, deduct the fee server-side and keep `feeBreakdown()` purely for the client-side preview.

Either way, keep the fee **shown before confirmation** — that's the difference between a normal platform fee and something that feels like a rug.



---

## Deploying to GitHub

This folder is a ready-to-push repository. From inside `woodlabs-xyz/`:

```bash
git init
git add .
git commit -m "Initial commit: Woodlabs-xyz launchpad UI"
git branch -M main
git remote add origin https://github.com/<your-username>/woodlabs-xyz.git
git push -u origin main
```

### Deploying the static site

Since there's no build step, any static host works as-is:

- **GitHub Pages** — Settings → Pages → Deploy from branch → `main` / root
- **Vercel / Netlify** — import the repo, leave the build command empty, output directory `/`
- **Cloudflare Pages** — same, no framework preset needed

---

## Audit notes

This build was run through an automated headless-browser pass (Playwright) across mobile and desktop viewports, not just read through. That caught a few issues that a code read-through alone missed:

- **Mobile nav drawer was permanently visible** — `.drawer` set `display: flex` directly, which overrode the browser's default `[hidden]{display:none}` rule regardless of the `hidden` attribute JS was toggling. On phone widths the drawer sat on screen at all times, over the left ~320px, blocking taps underneath. Fixed with a global `[hidden]{display:none!important}` safety rule so the attribute always wins.
- **Forum upvote/downvote count was wrong on a direct flip** — switching straight from a downvote to an upvote (or vice versa) only moved the count by 1 instead of 2, because the code checked "was the other button active?" *after* already clearing that button's class. Fixed by reading both states before mutating anything; added `aria-pressed` so the toggle state is announced too.
- **Token cards weren't keyboard-operable** — marked `role="button" tabindex="0"` for screen readers, but custom ARIA roles don't get free Enter/Space activation the way native `<button>`/`<a>` do. Added a keydown handler.
- **Fragile CSS class reuse** — the homepage's leaderboard preview strip reused the `.lb-cards` class, which the full Leaderboard page hides on desktop in favor of a table. It happened to still render (an inline style was winning by accident), but it was one refactor away from silently disappearing on desktop. Split into its own `.lb-preview-cards` class.
- **"Featured" badge overlapped the price-change %** — both are positioned in the card's top-right corner; on any Featured card the text collided and became unreadable. Fixed by reserving space for the badge instead of floating it over live content.
- **No fallback for failed/slow avatar images** — a broken image renders as a jarring white box on this dark theme. Added a dark background + `object-fit: cover` to every avatar/token image as a fallback.
- **`--text-faint` was under AA contrast** (~4:1 against the background, small text needs 4.5:1) — lightened slightly.

## Known limitation

Votes and the "trending" preview on the homepage render from the same mock post data independently from the Forum page's copy — voting on one doesn't sync to the other, since state lives in the DOM, not a shared store. Worth keeping in mind if you wire this up to a real backend: move vote state into `data.js` (or an API) rather than reading/writing DOM classes directly.

## Roadmap ideas (not implemented)

- Real wallet connection (MetaMask/Phantom via EIP-1193 / Solana wallet adapter)
- Live on-chain token metrics (subgraph or indexer-backed)
- WebSocket-driven live battle scores instead of static mock scores
- Persisted votes/auth via a backend (currently in-memory only, resets on reload)

## License

MIT — see [LICENSE](LICENSE).
