# Sticker overlays

Transparent 1024 x 1024 PNG stickers for the PFP Studio and Raid & Meme Maker.
Each file is wired to a trait entry in `src/lib/constants.ts` with an `imageUrl`
field. VIP stickers also carry `vip: true` and stay locked until the wallet holds
10,000+ $ARIES or Demo Warlord Mode is on.

| File | Trait name | Category | Tier |
| --- | --- | --- | --- |
| `horns-gold.png` | Forged Golden Ram Horns | Stickers | Public |
| `crown-laurel.png` | Imperial Roman Laurel Crown | Stickers | Public |
| `eyes-fire.png` | Golden Fire Laser Eyes | Stickers | Public |
| `frame-warlord.png` | Warlord Gold & Crimson Frame | Stickers | Public |
| `horns-flaming.png` | Flaming Ram Horns | Horns & Crowns | VIP |
| `helmet-warlord.png` | Warlord Helmet | Horns & Crowns | VIP |
| `armor-pauldrons.png` | Roman Pauldrons | Armor & Frames | VIP |
| `badge-warlord.png` | $ARIES Warlord Seal | Armor & Frames | VIP |
| `sticker-diamond-hands.png` | Diamond Hands Golden Gauntlets | Stickers | Public |
| `sticker-aries-coin.png` | Golden Aries Coin | Stickers | Public |
| `sticker-bullish-arrow.png` | Bullish Golden Arrow | Stickers | Public |
| `sticker-raid-horn.png` | Warlord War Horn | Stickers | Public |
| `wear-winged-crown.png` | Winged Golden Diadem | Horns & Crowns | Public |
| `wear-obsidian-crown.png` | Obsidian War Crown | Horns & Crowns | Public |
| `wear-war-paint.png` | Crimson War Paint | Eyes & Aura | Public |
| `wear-gold-chain.png` | Warlord Gold Chain | Armor & Frames | Public |

Sticker PNGs load with `crossOrigin="anonymous"`. If a PNG still has a solid
white background, the loader strips border-connected near-white pixels
(R, G, B > 240) on an offscreen canvas at load time, so exports and clipboard
copies stay untainted. `thumbCrop` in the trait entry frames the picker thumbnail.

To swap art, replace a file with a transparent PNG of the same name and keep the
subject centred on a square canvas (1024 x 1024 works best). To add a new sticker,
drop the PNG here, add a trait with `imageUrl: '/assets/stickers/<file>.png'`, and
set `artW` and `artH` to the image size.
