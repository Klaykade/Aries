import type {
  BannerColor,
  BaseId,
  BannerFont,
  BannerState,
  BannerTemplateId,
  BackgroundId,
  MemeState,
  MemeTemplateId,
  PfpState,
  TraitCategory,
  TraitDef,
} from '../types';

export const TRADE_URL =
  'https://horizonxrpl.com/token/4152494553000000000000000000000000000000:r4vGRsjjPfrNTU4oK73et7ncVdLEzXu3ei?ref=QYxYETCPgK';

export const ARIES_CURRENCY_HEX = '4152494553000000000000000000000000000000';
export const ARIES_ISSUER = 'r4vGRsjjPfrNTU4oK73et7ncVdLEzXu3ei';
export const WARLORD_THRESHOLD = 10_000;
export const XRPL_MAINNET = 'xrpl:0';

/** Prefix public asset paths with the Vite base path (needed for sub-path hosts like GitHub Pages). */
const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

export const XRPL_ENDPOINTS = Array.from(
  new Set([import.meta.env.VITE_XRPL_WSS, 'wss://xrplcluster.com', 'wss://s1.ripple.com'].filter(Boolean)),
) as string[];

export interface BackgroundDef {
  id: BackgroundId;
  name: string;
  tagline: string;
  imageUrl: string;
  vip?: boolean;
}

/** 1:1 background presets for the PFP Studio. VIP backgrounds need Verified Warlord or Demo mode. */
export const PRESETS: BackgroundDef[] = [
  { id: 'arena', name: 'Dark Obsidian Arena', tagline: 'Obsidian colosseum · ember torches', imageUrl: asset('/assets/backgrounds/bg-arena-1x1.jpg') },
  { id: 'temple', name: 'Crimson Lunar New Year Temple', tagline: 'Lantern sky · crimson halls', imageUrl: asset('/assets/backgrounds/bg-temple-1x1.jpg') },
  { id: 'forge', name: 'Golden Ember Forge', tagline: 'Molten rivers · golden embers', imageUrl: asset('/assets/backgrounds/bg-forge-1x1.jpg') },
  { id: 'constellation', name: 'Celestial Aries Constellation', tagline: 'Golden ram · astral wheel', imageUrl: asset('/assets/backgrounds/bg-constellation-1x1.jpg') },
  { id: 'throne', name: 'Imperial Roman Warlord Throne Hall', tagline: 'Crimson banners · marble hall', imageUrl: asset('/assets/backgrounds/bg-throne-1x1.jpg'), vip: true },
  { id: 'citadel', name: 'Highland Citadel Fortress at Dawn', tagline: 'Highland ramparts · first light', imageUrl: asset('/assets/backgrounds/bg-citadel-1x1.jpg'), vip: true },
];

export const PRESET_MAP = Object.fromEntries(PRESETS.map((preset) => [preset.id, preset])) as Record<BackgroundId, BackgroundDef>;

/** 3:1 background presets for the X Banner Forge. VIP backgrounds need Verified Warlord or Demo mode. */
export const BANNER_BACKGROUNDS: BackgroundDef[] = [
  { id: 'arena', name: 'Dark Obsidian Arena', tagline: 'Obsidian colosseum · ember torches', imageUrl: asset('/assets/backgrounds/bg-arena-3x1.jpg') },
  { id: 'temple', name: 'Crimson Lunar New Year Temple', tagline: 'Lantern sky · crimson halls', imageUrl: asset('/assets/backgrounds/bg-temple-3x1.jpg') },
  { id: 'forge', name: 'Golden Ember Forge', tagline: 'Molten rivers · golden embers', imageUrl: asset('/assets/backgrounds/bg-forge-3x1.jpg') },
  { id: 'constellation', name: 'Celestial Aries Constellation', tagline: 'Golden ram · astral wheel', imageUrl: asset('/assets/backgrounds/bg-constellation-3x1.jpg') },
  { id: 'throne', name: 'Imperial Roman Warlord Throne Hall', tagline: 'Crimson banners · marble hall', imageUrl: asset('/assets/backgrounds/bg-throne-3x1.jpg'), vip: true },
  { id: 'citadel', name: 'Highland Citadel Fortress at Dawn', tagline: 'Highland ramparts · first light', imageUrl: asset('/assets/backgrounds/bg-citadel-3x1.jpg'), vip: true },
];

export const BANNER_BACKGROUND_MAP = Object.fromEntries(BANNER_BACKGROUNDS.map((bg) => [bg.id, bg])) as Record<BackgroundId, BackgroundDef>;

export interface BaseDef {
  id: BaseId;
  name: string;
  tagline: string;
  imageUrl: string;
}

/** Mascot character bases, drawn in front of the background layer and under stickers. */
export const BASES: BaseDef[] = [
  { id: 'ivory', name: 'Ivory Warlord', tagline: 'White fur · gold armor · crimson cape', imageUrl: asset('/assets/mascots/base-ivory.png') },
  { id: 'obsidian', name: 'Obsidian Warlord', tagline: 'Charcoal fur · black armor · gold trim', imageUrl: asset('/assets/mascots/base-obsidian.png') },
  { id: 'crimson', name: 'Crimson Warlord', tagline: 'Red fur · bronze armor · ember eyes', imageUrl: asset('/assets/mascots/base-crimson.png') },
  { id: 'azure', name: 'Azure Warlord', tagline: 'Blue fur · silver armor · blue cape', imageUrl: asset('/assets/mascots/base-azure.png') },
  { id: 'emerald', name: 'Emerald Warlord', tagline: 'Green fur · gold armor · green cape', imageUrl: asset('/assets/mascots/base-emerald.png') },
  { id: 'amethyst', name: 'Amethyst Warlord', tagline: 'Violet fur · dark gold armor · purple cape', imageUrl: asset('/assets/mascots/base-amethyst.png') },
  { id: 'solar', name: 'Solar Warlord', tagline: 'Golden fur · bronze horns · orange cape', imageUrl: asset('/assets/mascots/base-solar.png') },
  { id: 'frost', name: 'Frost Warlord', tagline: 'Ice-blue fur · silver armor · ice cape', imageUrl: asset('/assets/mascots/base-frost.png') },
];

export const BASE_MAP = Object.fromEntries(BASES.map((base) => [base.id, base])) as Record<BaseId, BaseDef>;

export const TRAIT_CATEGORIES: TraitCategory[] = ['Stickers', 'Horns & Crowns', 'Eyes & Aura', 'Armor & Frames'];

export const TRAITS: TraitDef[] = [
  // Stickers (transparent PNG overlays from public/assets/stickers)
  {
    id: 'sticker-horns-gold',
    name: 'Forged Golden Ram Horns',
    category: 'Stickers',
    artW: 1024,
    artH: 1024,
    imageUrl: asset('/assets/stickers/horns-gold.png'),
    thumbCrop: [0.04, 0.26, 0.92, 0.49],
    initial: { x: 0.5, y: 0.33, scale: 1.0 },
    hint: 'Sticker drop 01 · engraved gold ram horns.',
  },
  {
    id: 'sticker-crown-laurel',
    name: 'Imperial Roman Laurel Crown',
    category: 'Stickers',
    artW: 1024,
    artH: 1024,
    imageUrl: asset('/assets/stickers/crown-laurel.png'),
    thumbCrop: [0.05, 0.3, 0.9, 0.4],
    initial: { x: 0.5, y: 0.345, scale: 0.84 },
    hint: 'Sticker drop 02 · wide laurel half-wreath with ruby.',
  },
  {
    id: 'sticker-eyes-fire',
    name: 'Golden Fire Laser Eyes',
    category: 'Stickers',
    artW: 1024,
    artH: 1024,
    imageUrl: asset('/assets/stickers/eyes-fire.png'),
    thumbCrop: [0.02, 0.12, 0.96, 0.59],
    initial: { x: 0.5, y: 0.55, scale: 0.68 },
    hint: 'Sticker drop 03 · blazing golden gaze.',
  },
  {
    id: 'sticker-frame-warlord',
    name: 'Warlord Gold & Crimson Frame',
    category: 'Stickers',
    artW: 1024,
    artH: 1024,
    imageUrl: asset('/assets/stickers/frame-warlord.png'),
    thumbCrop: [0.02, 0.01, 0.96, 0.97],
    initial: { x: 0.5, y: 0.5, scale: 1.0 },
    hint: 'Sticker drop 04 · circular ram border.',
  },
  {
    id: 'sticker-diamond-hands',
    name: 'Diamond Hands Golden Gauntlets',
    category: 'Stickers',
    artW: 1024,
    artH: 1024,
    imageUrl: asset('/assets/stickers/sticker-diamond-hands.png'),
    thumbCrop: [0.03, 0.16, 0.94, 0.68],
    initial: { x: 0.5, y: 0.68, scale: 0.5 },
    hint: 'Sticker drop 05 · gauntlets gripping glowing diamonds.',
  },
  {
    id: 'sticker-aries-coin',
    name: 'Golden Aries Coin',
    category: 'Stickers',
    artW: 1024,
    artH: 1024,
    imageUrl: asset('/assets/stickers/sticker-aries-coin.png'),
    thumbCrop: [0.03, 0.03, 0.94, 0.94],
    initial: { x: 0.78, y: 0.8, scale: 0.34 },
    hint: 'Sticker drop 06 · embossed ram-head coin.',
  },
  {
    id: 'sticker-bullish-arrow',
    name: 'Bullish Golden Arrow',
    category: 'Stickers',
    artW: 1024,
    artH: 1024,
    imageUrl: asset('/assets/stickers/sticker-bullish-arrow.png'),
    thumbCrop: [0.03, 0.08, 0.94, 0.84],
    initial: { x: 0.76, y: 0.25, scale: 0.42 },
    hint: 'Sticker drop 07 · flaming gold arrow pointing up.',
  },
  {
    id: 'sticker-raid-horn',
    name: 'Warlord War Horn',
    category: 'Stickers',
    artW: 1024,
    artH: 1024,
    imageUrl: asset('/assets/stickers/sticker-raid-horn.png'),
    thumbCrop: [0.03, 0.12, 0.94, 0.76],
    initial: { x: 0.7, y: 0.7, scale: 0.46 },
    hint: 'Sticker drop 08 · ornate battle horn with crimson ribbon.',
  },
  // Horns & Crowns
  {
    id: 'golden-horns',
    name: 'Golden Ram Horns',
    category: 'Horns & Crowns',
    artW: 1000,
    artH: 620,
    initial: { x: 0.5, y: 0.32, scale: 0.96 },
    hint: 'Massive forged-gold horns.',
  },
  {
    id: 'warlord-helmet',
    name: 'Warlord Helmet',
    category: 'Horns & Crowns',
    vip: true,
    artW: 1024,
    artH: 1024,
    imageUrl: asset('/assets/stickers/helmet-warlord.png'),
    thumbCrop: [0.08, 0.04, 0.84, 0.92],
    initial: { x: 0.5, y: 0.47, scale: 0.62 },
    hint: 'Holder exclusive. Ram-horned helm with crimson plume.',
  },
  {
    id: 'laurel-crown',
    name: 'Imperial Gold Laurel Crown',
    category: 'Horns & Crowns',
    artW: 1000,
    artH: 360,
    initial: { x: 0.5, y: 0.255, scale: 0.86 },
    hint: 'Laurel wreath with ruby centrepiece.',
  },
  {
    id: 'flaming-horns',
    name: 'Flaming Ram Horns',
    category: 'Horns & Crowns',
    vip: true,
    artW: 1024,
    artH: 1024,
    imageUrl: asset('/assets/stickers/horns-flaming.png'),
    thumbCrop: [0.05, 0.05, 0.9, 0.76],
    initial: { x: 0.5, y: 0.33, scale: 0.95 },
    hint: 'Holder exclusive. Crowned in living fire.',
  },
  {
    id: 'wear-winged-crown',
    name: 'Winged Golden Diadem',
    category: 'Horns & Crowns',
    artW: 1024,
    artH: 1024,
    imageUrl: asset('/assets/stickers/wear-winged-crown.png'),
    thumbCrop: [0.03, 0.25, 0.94, 0.5],
    initial: { x: 0.5, y: 0.23, scale: 0.67 },
    hint: 'Golden laurel circlet with spread eagle wings.',
  },
  {
    id: 'wear-obsidian-crown',
    name: 'Obsidian War Crown',
    category: 'Horns & Crowns',
    artW: 1024,
    artH: 1024,
    imageUrl: asset('/assets/stickers/wear-obsidian-crown.png'),
    thumbCrop: [0.03, 0.03, 0.94, 0.94],
    initial: { x: 0.5, y: 0.21, scale: 0.38 },
    hint: 'Black iron spiked crown with a crimson ruby.',
  },
  // Eyes & Aura
  {
    id: 'golden-eyes',
    name: 'Glowing Golden Eyes',
    category: 'Eyes & Aura',
    artW: 1000,
    artH: 300,
    initial: { x: 0.5, y: 0.525, scale: 0.6 },
    hint: 'Molten gold gaze.',
  },
  {
    id: 'laser-eyes',
    name: 'Laser Fire Eyes',
    category: 'Eyes & Aura',
    artW: 1000,
    artH: 560,
    initial: { x: 0.5, y: 0.49, scale: 0.62 },
    hint: 'Twin crimson beams.',
  },
  {
    id: 'battle-scar',
    name: 'Crimson Battle Scar',
    category: 'Eyes & Aura',
    artW: 420,
    artH: 560,
    initial: { x: 0.6, y: 0.56, scale: 0.92 },
    hint: 'Three battle marks across the cheek.',
  },
  {
    id: 'golden-aura',
    name: 'Golden Ember Aura',
    category: 'Eyes & Aura',
    artW: 1000,
    artH: 1000,
    initial: { x: 0.5, y: 0.5, scale: 0.96 },
    hint: 'Swirling gold embers and light arcs.',
  },
  {
    id: 'wear-war-paint',
    name: 'Crimson War Paint',
    category: 'Eyes & Aura',
    artW: 1024,
    artH: 1024,
    imageUrl: asset('/assets/stickers/wear-war-paint.png'),
    thumbCrop: [0.03, 0.03, 0.94, 0.94],
    initial: { x: 0.5, y: 0.53, scale: 0.46 },
    hint: 'Twin sets of crimson claw-mark stripes.',
  },
  // Armor & Frames
  {
    id: 'pauldrons',
    name: 'Roman Pauldrons',
    category: 'Armor & Frames',
    vip: true,
    artW: 1024,
    artH: 1024,
    imageUrl: asset('/assets/stickers/armor-pauldrons.png'),
    thumbCrop: [0.02, 0.17, 0.96, 0.65],
    initial: { x: 0.5, y: 0.79, scale: 0.78 },
    hint: 'Holder exclusive. Ram-crested Roman shoulder armour.',
  },
  {
    id: 'crimson-cape',
    name: 'Crimson Warlord Cape',
    category: 'Armor & Frames',
    artW: 1000,
    artH: 1000,
    initial: { x: 0.5, y: 0.5, scale: 0.96 },
    hint: 'Royal crimson drape with gold hem.',
  },
  {
    id: 'wear-gold-chain',
    name: 'Warlord Gold Chain',
    category: 'Armor & Frames',
    artW: 1024,
    artH: 1024,
    imageUrl: asset('/assets/stickers/wear-gold-chain.png'),
    thumbCrop: [0.15, 0.03, 0.7, 0.94],
    initial: { x: 0.5, y: 0.76, scale: 0.62 },
    hint: 'Heavy gold chain with a ram-head medallion.',
  },
  {
    id: 'goat-frame',
    name: '"YEAR OF THE GOAT" Gold Corner Frame',
    category: 'Armor & Frames',
    artW: 1000,
    artH: 1000,
    initial: { x: 0.5, y: 0.5, scale: 1.0 },
    hint: 'Lunar New Year corner frame.',
  },
  {
    id: 'pfp-ring',
    name: '"$ARIES WARLORD" Circular PFP Border Ring',
    category: 'Armor & Frames',
    artW: 1000,
    artH: 1000,
    initial: { x: 0.5, y: 0.5, scale: 1.0 },
    hint: 'Engraved circular profile border.',
  },
  {
    id: 'vip-aura-frame',
    name: 'Gold Aura Frame',
    category: 'Armor & Frames',
    vip: true,
    artW: 1000,
    artH: 1000,
    initial: { x: 0.5, y: 0.5, scale: 1.0 },
    hint: 'Holder exclusive. Animated-style aura border.',
  },
  {
    id: 'vip-seal',
    name: '$ARIES Warlord Seal',
    category: 'Armor & Frames',
    vip: true,
    artW: 1024,
    artH: 1024,
    imageUrl: asset('/assets/stickers/badge-warlord.png'),
    thumbCrop: [0.02, 0.1, 0.96, 0.85],
    initial: { x: 0.84, y: 0.17, scale: 0.36 },
    hint: 'Holder exclusive. The mark of a Verified Warlord.',
  },
];

export const TRAIT_MAP: Record<string, TraitDef> = Object.fromEntries(TRAITS.map((t) => [t.id, t]));

export const INITIAL_PFP_STATE: PfpState = {
  baseId: 'ivory',
  base: { kind: 'preset', presetId: 'arena' },
  items: [
    {
      id: 'starter-horns',
      traitId: 'golden-horns',
      x: 500,
      y: 320,
      scale: 0.96,
      rotation: 0,
      flipX: false,
      opacity: 1,
    },
    {
      id: 'starter-ring',
      traitId: 'pfp-ring',
      x: 500,
      y: 500,
      scale: 1.0,
      rotation: 0,
      flipX: false,
      opacity: 1,
    },
  ],
  filters: { brightness: 100, contrast: 100, saturation: 100, forged: false },
};

export interface BannerTemplateDef {
  id: BannerTemplateId;
  name: string;
  shortName: string;
  eyebrow: string;
  headline: string;
  subheadline: string;
  handle: string;
  textPos: { x: number; y: number };
  defaultColor: BannerColor;
}

export const BANNER_TEMPLATES: BannerTemplateDef[] = [
  {
    id: 'forged',
    name: 'Forged in Fire, Crowned in Gold',
    shortName: 'Forged in Fire',
    eyebrow: 'Arena · Constellation',
    headline: 'Forged in Fire, Crowned in Gold',
    subheadline: 'The Warlord Armory · $ARIES on the XRP Ledger',
    handle: '@YourHandle',
    textPos: { x: 0.64, y: 0.47 },
    defaultColor: 'gold',
  },
  {
    id: 'lunar',
    name: 'Year of the Goat x $ARIES',
    shortName: 'Year of the Goat',
    eyebrow: 'Lanterns · Lunar Fortune',
    headline: 'Year of the Goat x $ARIES',
    subheadline: 'Fortune favors the bold. Enter the Warlord Armory.',
    handle: '@YourHandle',
    textPos: { x: 0.645, y: 0.47 },
    defaultColor: 'gold',
  },
  {
    id: 'charts',
    name: 'The Warlord of the Charts',
    shortName: 'Warlord of the Charts',
    eyebrow: 'Battle Standard · Ticker Callout',
    headline: 'The Warlord of the Charts',
    subheadline: 'No fear at the top. Only $ARIES.',
    handle: '@YourHandle',
    textPos: { x: 0.595, y: 0.4 },
    defaultColor: 'gold',
  },
];

export const BANNER_TEMPLATE_MAP = Object.fromEntries(BANNER_TEMPLATES.map((t) => [t.id, t])) as Record<
  BannerTemplateId,
  BannerTemplateDef
>;

export const INITIAL_BANNER_STATE: BannerState = {
  templateId: 'forged',
  backgroundId: 'arena',
  headline: BANNER_TEMPLATE_MAP.forged.headline,
  subheadline: BANNER_TEMPLATE_MAP.forged.subheadline,
  handle: BANNER_TEMPLATE_MAP.forged.handle,
  font: 'serif',
  color: 'gold',
  shadow: true,
  textPos: { ...BANNER_TEMPLATE_MAP.forged.textPos },
};

export const BANNER_FONTS: { id: BannerFont; label: string; sample: string }[] = [
  { id: 'serif', label: 'Mythic Serif', sample: 'Cinzel' },
  { id: 'impact', label: 'Bold Impact', sample: 'Impact' },
];

export const BANNER_COLORS: { id: BannerColor; label: string; swatch: string }[] = [
  { id: 'gold', label: 'Forge Gold', swatch: 'linear-gradient(135deg,#FFF0B3,#F5C542 45%,#B8861B)' },
  { id: 'white', label: 'Ivory', swatch: '#F8F9FA' },
  { id: 'crimson', label: 'Crimson', swatch: 'linear-gradient(135deg,#FF7A70,#B81D24)' },
];

export interface MemeTemplateDef {
  id: MemeTemplateId;
  name: string;
  caption: string;
  topText: string;
  bottomText: string;
  ariaLabel: string;
}

export const MEME_TEMPLATES: MemeTemplateDef[] = [
  {
    id: 'raid',
    name: 'RAID TIME — CHARGE THE POST!',
    caption: 'Battle cry',
    topText: 'RAID TIME',
    bottomText: 'CHARGE THE POST!',
    ariaLabel: 'Raid time meme',
  },
  {
    id: 'burn',
    name: 'ARIES BURN — SUPPLY REDUCED',
    caption: 'Burn notice',
    topText: 'ARIES BURN',
    bottomText: 'SUPPLY REDUCED',
    ariaLabel: 'Aries burn meme',
  },
  {
    id: 'goat',
    name: 'GOAT vs. ARIES',
    caption: 'Lunar showdown',
    topText: 'GOAT vs. ARIES',
    bottomText: 'YEAR OF THE GOAT MEETS THE WARLORD',
    ariaLabel: 'Goat versus Aries meme',
  },
  {
    id: 'gm',
    name: 'GM WARLORDS',
    caption: 'Morning rally',
    topText: 'GM WARLORDS',
    bottomText: 'FUEL THE CONVICTION · $ARIES',
    ariaLabel: 'GM Warlords meme',
  },
  {
    id: 'blank',
    name: 'Blank Meme Canvas',
    caption: 'Your image, your caption',
    topText: 'TOP TEXT',
    bottomText: 'BOTTOM TEXT',
    ariaLabel: 'Blank meme canvas',
  },
];

export const MEME_TEMPLATE_MAP = Object.fromEntries(MEME_TEMPLATES.map((t) => [t.id, t])) as Record<
  MemeTemplateId,
  MemeTemplateDef
>;

export const INITIAL_MEME_STATE: MemeState = {
  templateId: 'raid',
  topText: MEME_TEMPLATE_MAP.raid.topText,
  bottomText: MEME_TEMPLATE_MAP.raid.bottomText,
  imageDataUrl: null,
  imageName: '',
  imageX: 0.5,
  imageY: 0.5,
  imageZoom: 1,
  stickers: [],
};

export const RAID_TWEETS: Record<MemeTemplateId, string> = {
  raid: 'RAID TIME, WARLORDS! ⚔️\n\nCharge the post. Like, repost, and reply with your best $ARIES meme. Leave no trench behind.\n\n#ARIES #XRPL #WarlordArmory',
  burn: 'THE FORGE IS HOT. 🔥\n\n$ARIES burns and the supply only gets tighter. Diamonds are made under pressure — so are warlords.\n\n#ARIES #XRPL #WarlordArmory',
  goat: 'Year of the Goat meets the Warlord of the Ledger. 🐐⚔️\n\nTwo legends. One arena. Pick your fighter — then load your bag.\n\n#ARIES #XRPL #YearOfTheGoat',
  gm: 'GM to the warlords still building through the fire. ☀️⚔️\n\nCoffee in one hand. Conviction in the other. Let the charts wake up.\n\n#ARIES #XRPL #WarlordArmory',
  blank: 'Fresh from the Warlord Armory. Forged in fire, crowned in gold. ⚔️\n\nMake your own legend with $ARIES on the XRP Ledger.\n\n#ARIES #XRPL #WarlordArmory',
};

export const WALLET_INSTALL_URL = 'https://joeywallet.xyz/extension';
