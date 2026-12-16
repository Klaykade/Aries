# Warlord Armory asset drop folders

The app ships with self-contained vector art. It needs no files from this folder to work.

```
public/assets/
  aries-warlord-icon.png     # 512x512 app icon used in the WalletConnect pairing prompt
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

## Using dropped-in files

These folders are staging areas for future art drops. The current build draws every
preset, trait, frame, banner, and meme scene from inline canvas code, so adding a file
here will not automatically create a new trait. To wire one in, add a trait entry in
`src/lib/constants.ts` and a draw or image branch in `src/lib/art/pfpArt.ts`.
