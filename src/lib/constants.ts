import type {
  BannerColor,
  BannerFont,
  BannerState,
  BannerTemplateId,
  MemeState,
  MemeTemplateId,
  PfpState,
  PresetId,
  TraitCategory,
  TraitDef,
} from '../types';

export const TRADE_URL =
  'https://horizonxrpl.com/token/4152494553000000000000000000000000000000:r4vGRsjjPfrNTU4oK73et7ncVdLEzXu3ei?ref=QYxYETCPgK';

export const ARIES_CURRENCY_HEX = '4152494553000000000000000000000000000000';
export const ARIES_ISSUER = 'r4vGRsjjPfrNTU4oK73et7ncVdLEzXu3ei';
export const WARLORD_THRESHOLD = 10_000;
export const XRPL_MAINNET = 'xrpl:0';

export const XRPL_ENDPOINTS = Array.from(
  new Set([import.meta.env.VITE_XRPL_WSS, 'wss://xrplcluster.com', 'wss://s1.ripple.com'].filter(Boolean)),
) as string[];

export const PRESETS: { id: PresetId; name: string; tagline: string }[] = [
  { id: 'arena', name: 'Dark Obsidian Arena', tagline: 'Colosseum shadows · gold dust' },
  { id: 'temple', name: 'Crimson Lunar Temple', tagline: 'Lantern glow · imperial red' },
  { id: 'forge', name: 'Golden Ember Forge', tagline: 'Molten sparks · bronze fire' },
  { id: 'celestial', name: 'Celestial Aries Constellation', tagline: 'Star wheel · midnight gold' },
];

export const TRAIT_CATEGORIES: TraitCategory[] = ['Horns & Crowns', 'Eyes & Aura', 'Armor & Frames'];

export const TRAITS: TraitDef[] = [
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
    name: 'Armored Warlord Helmet',
    category: 'Horns & Crowns',
    artW: 1000,
    artH: 620,
    initial: { x: 0.5, y: 0.33, scale: 0.95 },
    hint: 'Corinthian helm with crimson plume.',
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
    name: 'Flaming Horns',
    category: 'Horns & Crowns',
    vip: true,
    artW: 1000,
    artH: 680,
    initial: { x: 0.5, y: 0.33, scale: 0.93 },
    hint: 'Holder exclusive. Crowned in living fire.',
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
  // Armor & Frames
  {
    id: 'pauldrons',
    name: 'Roman Gold Shoulder Pauldrons',
    category: 'Armor & Frames',
    artW: 1000,
    artH: 420,
    initial: { x: 0.5, y: 0.8, scale: 0.94 },
    hint: 'Layered gold plate armour.',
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
    name: 'Verified Warlord Corner Seal',
    category: 'Armor & Frames',
    vip: true,
    artW: 400,
    artH: 400,
    initial: { x: 0.855, y: 0.145, scale: 0.64 },
    hint: 'Holder exclusive. The mark of a Verified Warlord.',
  },
];

export const TRAIT_MAP: Record<string, TraitDef> = Object.fromEntries(TRAITS.map((t) => [t.id, t]));

export const INITIAL_PFP_STATE: PfpState = {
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
};

export const RAID_TWEETS: Record<MemeTemplateId, string> = {
  raid: 'RAID TIME, WARLORDS! ⚔️\n\nCharge the post. Like, repost, and reply with your best $ARIES meme. Leave no trench behind.\n\n#ARIES #XRPL #WarlordArmory',
  burn: 'THE FORGE IS HOT. 🔥\n\n$ARIES burns and the supply only gets tighter. Diamonds are made under pressure — so are warlords.\n\n#ARIES #XRPL #WarlordArmory',
  goat: 'Year of the Goat meets the Warlord of the Ledger. 🐐⚔️\n\nTwo legends. One arena. Pick your fighter — then load your bag.\n\n#ARIES #XRPL #YearOfTheGoat',
  gm: 'GM to the warlords still building through the fire. ☀️⚔️\n\nCoffee in one hand. Conviction in the other. Let the charts wake up.\n\n#ARIES #XRPL #WarlordArmory',
  blank: 'Fresh from the Warlord Armory. Forged in fire, crowned in gold. ⚔️\n\nMake your own legend with $ARIES on the XRP Ledger.\n\n#ARIES #XRPL #WarlordArmory',
};

export const WALLET_INSTALL_URL = 'https://joeywallet.xyz/extension';
