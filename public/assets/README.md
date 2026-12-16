# Warlord Armory asset drop folders

The app ships with self-contained vector art. It needs no files from this folder to work.

```
public/assets/
  aries-warlord-icon.png     # 512x512 app icon used in the WalletConnect pairing prompt
  stickers/                  # Wired transparent PNG sticker traits (4 public + 4 VIP)
  mascots/                   # Drop custom transparent PNG mascots here
  overlays/                  # Drop custom transparent PNG traits or stickers here
  backgrounds/               # Drop custom background PNG/JPG files here
  templates/                 # Drop custom banner or meme template art here
```

## Mascot files

Use transparent PNG files with square dimensions (1200 x 1200 px or larger).
Keep the subject centred with about 8% padding so horns and crowns still fit.
Suggested names: `warlord-ram-hero.png`, `warlord-ram-forge.png`, `warlord-ram-celestial.png`.

## Overlay files

Use transparent PNG files. PFP stickers work best at 1000 x 1000 px.
Full-canvas frames should keep a transparent centre.

## Sticker files

The `stickers/` folder is live. Each PNG is a trait with `imageUrl` in
`src/lib/constants.ts` and appears in the PFP Studio under **Stickers**. To swap art,
replace a PNG with the same file name (transparent, 1024 x 1024 px). See
`stickers/README.md` for the file list.

## Using dropped-in files

`mascots/`, `overlays/`, `backgrounds/`, and `templates/` are staging areas for future
art drops. The current build draws every preset, trait, frame, banner, and meme scene
from inline canvas code, so adding a file to those folders will not automatically
create a new trait. To wire one in, add a trait entry with `imageUrl` in
`src/lib/constants.ts` (the PFP renderer draws the PNG for you).
