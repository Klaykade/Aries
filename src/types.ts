export type TabId = 'pfp' | 'banner' | 'meme';

export type PresetId = 'arena' | 'temple' | 'forge' | 'celestial';

export type TraitCategory = 'Horns & Crowns' | 'Eyes & Aura' | 'Armor & Frames';

export interface TraitDef {
  id: string;
  name: string;
  category: TraitCategory;
  vip?: boolean;
  artW: number;
  artH: number;
  initial: { x: number; y: number; scale: number };
  hint?: string;
}

export interface OverlayItem {
  id: string;
  traitId: string;
  /** Center X in native canvas pixels. */
  x: number;
  /** Center Y in native canvas pixels. */
  y: number;
  scale: number;
  /** Rotation in radians. */
  rotation: number;
  flipX: boolean;
  opacity: number;
}

export interface PfpFilters {
  brightness: number;
  contrast: number;
  saturation: number;
  forged: boolean;
}

export interface PfpState {
  base:
    | { kind: 'preset'; presetId: PresetId }
    | { kind: 'upload'; imageDataUrl: string; imageName: string };
  items: OverlayItem[];
  filters: PfpFilters;
}

export type BannerTemplateId = 'forged' | 'lunar' | 'charts';
export type BannerFont = 'serif' | 'impact';
export type BannerColor = 'gold' | 'white' | 'crimson';

export interface BannerState {
  templateId: BannerTemplateId;
  headline: string;
  subheadline: string;
  handle: string;
  font: BannerFont;
  color: BannerColor;
  shadow: boolean;
  textPos: { x: number; y: number };
}

export type MemeTemplateId = 'raid' | 'burn' | 'goat' | 'gm' | 'blank';

export interface MemeState {
  templateId: MemeTemplateId;
  topText: string;
  bottomText: string;
  imageDataUrl: string | null;
  imageName: string;
  imageX: number;
  imageY: number;
  imageZoom: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Point {
  x: number;
  y: number;
}
