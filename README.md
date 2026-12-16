# The Warlord Armory

The $ARIES generator for the XRP Ledger: a profile picture studio, an X banner
forge, and a raid and meme maker. Users add traits and sticker overlays, drag,
resize, rotate, flip, and layer them on a canvas, then download a high-resolution
PNG or copy it to the clipboard.

- **Warlord PFP Studio** — 1000 × 1000 PFP with 4 preset scenes, trait layers, 8 PNG sticker overlays, and upload support.
- **X Banner Forge** — 1500 × 500 header with 3 templates and editable headline, subheadline, and handle.
- **Raid & Meme Maker** — 1080 × 1080 card with templates, Impact captions, sticker overlays, a background upload, and ready-to-post raid text.
- **Tier gate** — a read-only XRPL check unlocks Verified Warlord VIP traits for wallets holding 10,000+ $ARIES. Demo Warlord Mode previews VIP traits without a wallet.
- **Public tier** — free exports carry a small corner watermark. Verified Warlords and Demo Warlord Mode export without it.

The app has no backend. Wallet access is read-only: it never asks for a signature
or a transaction, and it stores nothing on a server.

## Quick start

Use Node 20.19+ or 22.12+ (Vite 7).

```bash
npm install
cp .env.example .env.local   # fill in the values below
npm run dev                  # http://localhost:3000
```

| Script | Use |
| --- | --- |
| `npm run dev` | Local dev server on port 3000 |
| `npm run build` | Type check and build the static site to `dist/` |
| `npm run preview` | Serve the built site on port 3000 |
| `npm run typecheck` | Type check only |
| `npm run deploy:pages` | Build for GitHub Pages and push to the `gh-pages` branch |

There is no automated test suite. Use `npm run typecheck`, `npm run build`, and a
manual pass in the browser.

## Environment variables

Copy `.env.example` to `.env.local` for local work. Set the same names in your
host's build settings for a deploy.

| Name | Needed for | Notes |
| --- | --- | --- |
| `VITE_APP_URL` | X / Open Graph link previews, WalletConnect prompt | Your public URL, no trailing slash. On Vercel you can leave it empty: the build uses `VERCEL_PROJECT_PRODUCTION_URL` (the project's `*.vercel.app` domain). Elsewhere the build prints a warning when it is empty. |
| `VITE_WALLETCONNECT_PROJECT_ID` | WalletConnect pairing (mobile and QR) | Free project ID from https://dashboard.reown.com. Without it the wallet dialog explains that WalletConnect is not configured; the Joey extension still works. |
| `VITE_XRPL_WSS` | Extra XRPL WebSocket endpoint | Optional. `wss://xrplcluster.com` and `wss://s1.ripple.com` are always tried after it. |

## Build and deploy on Vercel

`npm run build` writes a fully static site to `dist/` (about 11 MB). `vercel.json`
sets the framework, build command, and output directory, so Vercel needs no
manual build settings.

1. Push this repository to GitHub.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Set the **Production Branch** to the branch you pushed (for example `main`).
4. Add environment variables if wanted: `VITE_WALLETCONNECT_PROJECT_ID` (mobile and QR pairing), and `VITE_APP_URL` only if you later use a custom domain. Leave `VITE_APP_URL` empty to use the Vercel domain: the build reads `VERCEL_PROJECT_PRODUCTION_URL` for the X card tags.
5. Click **Deploy**. Vercel gives the project a link such as `https://<project-name>.vercel.app`.
6. Copy that link into the Reown project's allowed origins (WalletConnect Dashboard → project settings). Changes take about 15 minutes.
7. Open the link in X to check the large preview card. Vite bakes the environment variables in at build time, so change them before the build, or redeploy after a change.

The same `dist/` folder also works on any static host (Cloudflare Pages,
Netlify, GitHub Pages, or an object store plus CDN). The three modes are tabs
inside one page, so no rewrite rules are needed.

## GitHub Pages mirror

The mirror at `https://klaykade.github.io/Aries/` is built from the `gh-pages`
branch. Run one command after every code change:

```bash
npm run deploy:pages
```

It builds with `VITE_BASE=/Aries/` and
`VITE_APP_URL=https://klaykade.github.io/Aries`, copies `dist/` to the
`gh-pages` branch, and pushes it. It does not change the Vercel deploy; Vercel
still builds from the source branch with base `/`. Push your source branch too
so Vercel gets the same code. The script uses `GITHUB_TOKEN` if it is set or in
`.env.local`; otherwise it uses your normal git login. To change the repo or
URL, set `GH_PAGES_REMOTE`, `GH_PAGES_BASE`, or `GH_PAGES_URL`.

## Before you publish

1. Check that the X card uses the Vercel link: `VITE_APP_URL` is empty, and the deployment shows `https://<project>.vercel.app/og-image.png` in the page source.
2. Set `VITE_WALLETCONNECT_PROJECT_ID` if WalletConnect pairing is wanted. Add the Vercel link to the Reown project's allowed origins.
3. Replace any sticker PNGs that are placeholders with final art, keeping the same file names (see `public/assets/stickers/README.md`).
4. Test with a real Joey Wallet: one account above 10,000 $ARIES, one below, and Demo Warlord Mode off and on. Test WalletConnect pairing on a phone.
5. After deploy, open the site on desktop and a real phone. Check that a locked VIP trait cannot be added, that exports and Copy Image work, and that a post containing the URL shows the large X card.

## VIP gating

A layer is visible when `isWarlord` is true:

- Verified Warlord: a connected wallet on XRPL Mainnet with a validated $ARIES trustline balance of 10,000 or more.
- Demo Warlord Mode: a local switch in the UI that previews VIP traits and watermark-free exports. It is a client-side preview and grants no real verification.

Locked VIP traits show a lock and cannot be added. If Demo Warlord Mode is turned
off while a VIP layer is on the canvas, the layer is hidden and cannot be selected
or dragged until Demo Warlord Mode is turned on again.

## Stickers and assets

Trait and sticker definitions live in `src/lib/constants.ts`. Sticker PNGs live in
`public/assets/stickers/` and load through `src/lib/stickers.ts`:

- images load with `crossOrigin="anonymous"` so exports and clipboard copies are not blocked;
- a PNG with an opaque white background has its border-connected near-white pixels (R, G, B > 240) removed on an offscreen canvas at load time;
- `thumbCrop` frames each PNG inside the picker thumbnail.

See `public/assets/stickers/README.md` for the file list and swap steps. The
`public/assets/{mascots,overlays,backgrounds,templates}/` folders are empty staging
folders for future art drops.

## Project layout

```
index.html                 Meta tags and the __SITE_URL__ placeholders
vite.config.ts             Vite config and the site URL plugin
public/                    favicon, og-image.png, sticker PNGs
src/components/            Header, PFP Studio, Banner Forge, Meme Maker, wallet dialog
src/lib/constants.ts       Traits, presets, templates, meme text, XRPL constants
src/lib/stickers.ts        Sticker loading, white-backdrop strip, ready hook
src/lib/wallet.tsx         Joey and WalletConnect state, balance check, Demo mode
src/lib/xrpl.ts            Read-only account_lines lookup over WebSocket
src/lib/art/              Canvas art for presets, traits, banners, and memes
src/lib/render/           Scene drawing, thumbnails, PNG export helpers
```
