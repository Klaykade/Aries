import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import {
  Check,
  Clipboard,
  Copy,
  Crown,
  Download,
  ExternalLink,
  FlipHorizontal2,
  ImagePlus,
  LayoutTemplate,
  Lock,
  Redo2,
  RotateCcw,
  Share2,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Upload,
} from 'lucide-react';
import type { MemeState, MemeTemplateId, OverlayItem, Point, TraitDef } from '../types';
import {
  INITIAL_MEME_STATE,
  MEME_TEMPLATES,
  MEME_TEMPLATE_MAP,
  RAID_TWEETS,
  TRAIT_MAP,
} from '../lib/constants';
import { copyPngToClipboard, downloadBlob, renderToBlob, todayStamp } from '../lib/format';
import { loadImageElement, processImageFile } from '../lib/images';
import { useHistory } from '../hooks/useHistory';
import { useLoadedImage } from '../hooks/useLoadedImage';
import { useWallet } from '../lib/wallet';
import { MEME_H, MEME_W, drawMeme } from '../lib/render/meme';
import { hitTestOverlay } from '../lib/render/pfp';
import { drawMemeThumbnail, drawTraitThumbnail } from '../lib/render/thumbnails';
import { STICKER_TRAITS, preloadStickerImages, useStickerImagesReady } from '../lib/stickers';
import type { C } from '../lib/art/primitives';
import { CanvasStage } from './CanvasStage';
import { ThumbCanvas } from './ThumbCanvas';
import { useToast } from './Toast';
import { Button, Eyebrow, Panel, RangeControl, Spinner } from './ui';

function freshMemeState(): MemeState {
  return { ...INITIAL_MEME_STATE, stickers: [] };
}

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return `meme-sticker-${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

const STICKER_DRAWERS: Record<string, (ctx: C, w: number, h: number) => void> = Object.fromEntries(
  STICKER_TRAITS.map((trait) => [
    trait.id,
    (ctx: C, w: number, h: number) => drawTraitThumbnail(ctx, trait.id, w, h),
  ]),
);

// Public stickers first, Verified Warlord VIP stickers after them.
const MEME_STICKERS = [...STICKER_TRAITS].sort(
  (a, b) => Number(Boolean(a.vip)) - Number(Boolean(b.vip)),
);

const MEME_DRAWERS: Record<MemeTemplateId, (ctx: C, w: number, h: number) => void> = {
  raid: (ctx, w, h) => drawMemeThumbnail(ctx, 'raid', w, h),
  burn: (ctx, w, h) => drawMemeThumbnail(ctx, 'burn', w, h),
  goat: (ctx, w, h) => drawMemeThumbnail(ctx, 'goat', w, h),
  gm: (ctx, w, h) => drawMemeThumbnail(ctx, 'gm', w, h),
  blank: (ctx, w, h) => drawMemeThumbnail(ctx, 'blank', w, h),
};

const INPUT_CLASS =
  'w-full rounded-xl border border-white/10 bg-[#0b0b0e] px-3 py-2.5 text-[13px] font-semibold uppercase tracking-wide text-ivory placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-ivory/25 transition focus:border-gold/60 focus:outline-none focus:ring-2 focus:ring-gold/15';

function TextField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between gap-2">
        <span className="text-[12.5px] font-medium text-ivory/85">{label}</span>
        {hint ? <span className="text-[10.5px] text-ivory/35">{hint}</span> : null}
      </span>
      {children}
    </label>
  );
}

export function MemeMaker() {
  const wallet = useWallet();
  const { notify } = useToast();
  const history = useHistory<MemeState>(freshMemeState);
  const state = history.present;

  const [exporting, setExporting] = useState<'download' | 'copy' | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [copiedTweet, setCopiedTweet] = useState(false);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [draggingSticker, setDraggingSticker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const stickerDragRef = useRef<{
    pointerId: number;
    itemId: string;
    startPoint: Point;
    startItem: OverlayItem;
    baseState: MemeState;
  } | null>(null);

  const isWarlord = wallet.isWarlord;
  const stickersReady = useStickerImagesReady();
  const selectedSticker = state.stickers.find((item) => item.id === selectedStickerId) ?? null;
  const selectedStickerDef = selectedSticker ? (TRAIT_MAP[selectedSticker.traitId] ?? null) : null;
  const template = MEME_TEMPLATE_MAP[state.templateId];
  const tweet = RAID_TWEETS[state.templateId];
  const intentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweet)}`;

  const imageSrc = state.imageDataUrl;
  const image = useLoadedImage(imageSrc);

  useEffect(() => {
    setCopiedTweet(false);
  }, [state.templateId]);

  useEffect(() => {
    if (selectedStickerDef?.vip && !isWarlord) setSelectedStickerId(null);
  }, [selectedStickerDef, isWarlord]);

  const draw = useCallback(
    (ctx: C, info: { preview: boolean }) => {
      void stickersReady;
      drawMeme(ctx, state, {
        preview: info.preview,
        isWarlord,
        image,
        selectedStickerId,
      });
    },
    [state, isWarlord, image, selectedStickerId, stickersReady],
  );

  /* ------------------------------- Stickers ------------------------------- */

  const addSticker = (def: TraitDef) => {
    if (def.vip && !isWarlord) {
      notify('Holder exclusive. Hold 10,000+ $ARIES or turn on Demo Warlord Mode to unlock.', 'info');
      return;
    }
    const scale = def.id === 'sticker-frame-warlord' ? MEME_W / def.artW : def.initial.scale * 0.74;
    const item: OverlayItem = {
      id: makeId(),
      traitId: def.id,
      x: def.initial.x * MEME_W,
      y: def.initial.y * MEME_H,
      scale: Math.round(scale * 1000) / 1000,
      rotation: 0,
      flipX: false,
      opacity: 1,
    };
    history.commit((prev) => ({ ...prev, stickers: [...prev.stickers, item] }));
    setSelectedStickerId(item.id);
    notify(`${def.name} added. Drag it on the card to move it.`, 'success');
  };

  const patchSelectedSticker = (changes: Partial<OverlayItem>, mergeKey?: string) => {
    if (!selectedSticker) return;
    history.commit(
      (prev) => ({
        ...prev,
        stickers: prev.stickers.map((item) =>
          item.id === selectedSticker.id ? { ...item, ...changes } : item,
        ),
      }),
      mergeKey ? { mergeKey } : undefined,
    );
  };

  const removeSelectedSticker = () => {
    if (!selectedSticker) return;
    history.commit((prev) => ({
      ...prev,
      stickers: prev.stickers.filter((item) => item.id !== selectedSticker.id),
    }));
    setSelectedStickerId(null);
  };

  const handleStickerPointerDown = (point: Point, event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    for (let i = state.stickers.length - 1; i >= 0; i -= 1) {
      const candidate = state.stickers[i];
      const def = TRAIT_MAP[candidate.traitId];
      if (!def || (def.vip && !isWarlord)) continue;
      if (hitTestOverlay(candidate, def, point)) {
        stickerDragRef.current = {
          pointerId: event.pointerId,
          itemId: candidate.id,
          startPoint: point,
          startItem: { ...candidate },
          baseState: state,
        };
        setSelectedStickerId(candidate.id);
        setDraggingSticker(true);
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // Pointer capture is best-effort.
        }
        return;
      }
    }
    setSelectedStickerId(null);
  };

  const handleStickerPointerMove = (point: Point, event: ReactPointerEvent<HTMLCanvasElement>) => {
    const drag = stickerDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = point.x - drag.startPoint.x;
    const dy = point.y - drag.startPoint.y;
    history.preview((prev) => ({
      ...prev,
      stickers: prev.stickers.map((item) =>
        item.id === drag.itemId
          ? {
              ...item,
              x: clamp(drag.startItem.x + dx, 0, MEME_W),
              y: clamp(drag.startItem.y + dy, 0, MEME_H),
            }
          : item,
      ),
    }));
  };

  const finishStickerDrag = (event: ReactPointerEvent<HTMLCanvasElement>, commit: boolean) => {
    const drag = stickerDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    stickerDragRef.current = null;
    setDraggingSticker(false);
    try {
      event.currentTarget.releasePointerCapture(drag.pointerId);
    } catch {
      // Capture may already be released.
    }
    if (!commit) {
      history.preview(drag.baseState);
      return;
    }
    history.commitPreview(drag.baseState);
  };

  /* ------------------------------- Template ------------------------------- */

  const chooseTemplate = (templateId: MemeTemplateId) => {
    const next = MEME_TEMPLATE_MAP[templateId];
    history.commit((prev) => ({
      ...prev,
      templateId,
      topText: next.topText,
      bottomText: next.bottomText,
      imageDataUrl: null,
      imageName: '',
      imageX: 0.5,
      imageY: 0.5,
      imageZoom: 1,
    }));
  };

  const updateText = (field: 'topText' | 'bottomText', value: string) => {
    history.commit((prev) => ({ ...prev, [field]: value }), { mergeKey: `meme-${field}` });
  };

  /* --------------------------------- Image --------------------------------- */

  const handleFile = async (file: File) => {
    setUploading(true);
    try {
      const processed = await processImageFile(file, 1500);
      history.commit((prev) => ({
        ...prev,
        imageDataUrl: processed.dataUrl,
        imageName: processed.name,
        imageX: 0.5,
        imageY: 0.5,
        imageZoom: 1,
      }));
      notify(`${processed.name} set as the meme background.`, 'success');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'The image could not be loaded.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const onFileInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) void handleFile(file);
  };

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragOver(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const removeImage = () => {
    history.commit((prev) => ({
      ...prev,
      imageDataUrl: null,
      imageName: '',
      imageX: 0.5,
      imageY: 0.5,
      imageZoom: 1,
    }));
  };

  const updateImage = (
    patch: Partial<Pick<MemeState, 'imageZoom' | 'imageX' | 'imageY'>>,
    mergeKey: string,
  ) => {
    history.commit((prev) => ({ ...prev, ...patch }), { mergeKey });
  };

  /* -------------------------------- Actions -------------------------------- */

  const resetCanvas = () => {
    history.commit(() => freshMemeState());
    setSelectedStickerId(null);
    notify('Meme canvas reset to the Raid Time template.', 'info');
  };

  const exportMeme = async (mode: 'download' | 'copy') => {
    if (exporting) return;
    setExporting(mode);
    try {
      let loaded: HTMLImageElement | null = null;
      if (state.imageDataUrl) {
        loaded = await loadImageElement(state.imageDataUrl);
      }
      await preloadStickerImages();
      const blob = await renderToBlob(
        (ctx) => {
          drawMeme(ctx, state, { preview: false, isWarlord, image: loaded });
        },
        MEME_W,
        MEME_H,
      );
      if (mode === 'download') {
        downloadBlob(blob, `aries-meme-${state.templateId}-${todayStamp()}.png`);
        notify('Raid card downloaded as a 1080 × 1080 PNG.', 'success');
      } else {
        await copyPngToClipboard(blob);
        notify('Image copied. Paste it into X or Telegram with Ctrl+V / Cmd+V.', 'success');
      }
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Export failed. Try again.', 'error');
    } finally {
      setExporting(null);
    }
  };

  const copyTweet = async () => {
    try {
      await navigator.clipboard.writeText(tweet);
      setCopiedTweet(true);
      notify('Raid text copied. Attach your card and post it on X.', 'success');
      window.setTimeout(() => setCopiedTweet(false), 2000);
    } catch {
      notify('Could not copy the text. Select it from the box and copy manually.', 'error');
    }
  };

  const exportLabel = wallet.isVerifiedWarlord
    ? 'Verified Warlord · clean export'
    : wallet.isDemoWarlord
      ? 'Demo Warlord · VIP preview export'
      : 'Public tier · corner watermark';

  return (
    <div className="grid gap-4 sm:gap-5 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_336px_326px]">
      {/* Canvas card */}
      <Panel className="p-2.5 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div>
            <Eyebrow>Live Canvas</Eyebrow>
            <p className="mt-0.5 text-[12.5px] text-ivory/45">1:1 raid card · 1080 × 1080 px · crisp PNG</p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider ${
              isWarlord
                ? 'border-gold/40 bg-gold/[0.09] text-gold'
                : 'border-white/10 bg-white/[0.03] text-ivory/50'
            }`}
          >
            {isWarlord ? <Crown size={11} aria-hidden="true" /> : <Lock size={10} aria-hidden="true" />}
            {exportLabel}
          </span>
        </div>

        <div className="mx-auto w-full max-w-[620px]">
          <div className="canvas-shell relative overflow-hidden rounded-2xl">
            <CanvasStage
              width={MEME_W}
              height={MEME_H}
              ariaLabel={`${template.name} meme canvas with top and bottom Impact captions. Drag a sticker to move it.`}
              draw={draw}
              cursor={draggingSticker ? 'grabbing' : 'default'}
              touchAction="pan-y"
              onPointerDown={handleStickerPointerDown}
              onPointerMove={handleStickerPointerMove}
              onPointerUp={(_point, event) => finishStickerDrag(event, true)}
              onPointerCancel={(_point, event) => finishStickerDrag(event, false)}
            />
          </div>
          <p className="mt-3 text-center text-[11.5px] leading-relaxed text-ivory/45">
            Top and bottom captions auto-fit in bold Impact style · tap a sticker on the card to select it, then drag
            to move it
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <Button
            variant="primary"
            className="flex-1 sm:flex-none"
            onClick={() => void exportMeme('download')}
            loading={exporting === 'download'}
            disabled={Boolean(exporting)}
            icon={<Download size={16} />}
          >
            Download PNG
          </Button>
          <Button
            variant="ghost"
            className="flex-1 sm:flex-none"
            onClick={() => void exportMeme('copy')}
            loading={exporting === 'copy'}
            disabled={Boolean(exporting)}
            icon={<Clipboard size={15} />}
          >
            Copy Image
          </Button>
          <span className="mx-0.5 hidden h-6 w-px bg-white/10 sm:block" aria-hidden="true" />
          <Button
            variant="dark"
            iconOnly
            onClick={history.undo}
            disabled={!history.canUndo || Boolean(exporting)}
            icon={<Undo2 size={16} />}
            aria-label="Undo"
            title="Undo"
          >
            <span className="hidden sm:inline">Undo</span>
          </Button>
          <Button
            variant="dark"
            iconOnly
            onClick={history.redo}
            disabled={!history.canRedo || Boolean(exporting)}
            icon={<Redo2 size={16} />}
            aria-label="Redo"
            title="Redo"
          >
            <span className="hidden sm:inline">Redo</span>
          </Button>
          <Button
            variant="dark"
            iconOnly
            onClick={resetCanvas}
            disabled={Boolean(exporting)}
            icon={<RotateCcw size={15} />}
            aria-label="Reset canvas"
            title="Reset canvas"
          >
            <span className="hidden sm:inline">Reset Canvas</span>
          </Button>
        </div>

        <div className="mx-auto mt-4 flex max-w-lg items-start gap-2.5 rounded-xl border border-gold/20 bg-gold/[0.05] px-3.5 py-2.5 text-[12px] leading-relaxed text-ivory/60">
          <Share2 size={15} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
          <span>
            The Raid Broadcast panel holds the ready-to-post text. Copy it, download your card, then attach the PNG in
            the X composer.
          </span>
        </div>
      </Panel>

      {/* Controls */}
      <Panel className="flex flex-col p-3 sm:p-4 lg:min-h-[460px]">
        <div className="space-y-6">
          {/* Templates */}
          <section>
            <div className="mb-2 flex items-center gap-2">
              <LayoutTemplate size={14} className="text-gold" aria-hidden="true" />
              <Eyebrow>Meme Templates</Eyebrow>
              <span className="ml-auto text-[10.5px] font-medium text-ivory/35">5 cards</span>
            </div>
            <div className="space-y-2">
              {MEME_TEMPLATES.map((item) => {
                const active = state.templateId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => chooseTemplate(item.id)}
                    aria-pressed={active}
                    className={`flex w-full items-center gap-3 rounded-xl border p-2 text-left transition ${
                      active
                        ? 'border-gold/60 bg-gold/[0.08] shadow-[0_0_0_1px_rgba(245,197,66,0.2)]'
                        : 'border-white/10 bg-[#0d0d11] hover:border-gold/40'
                    }`}
                  >
                    <span className="block h-[58px] w-[58px] shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#08080b]">
                      <ThumbCanvas width={116} height={116} drawKey={`meme-${item.id}`} draw={MEME_DRAWERS[item.id]} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12px] font-semibold leading-snug text-ivory/92">{item.name}</span>
                      <span className="mt-1 block text-[10.5px] font-medium uppercase tracking-wider text-ivory/38">
                        {item.caption}
                      </span>
                    </span>
                    <span
                      className={`mr-1 h-2 w-2 shrink-0 rounded-full ${active ? 'bg-gold shadow-[0_0_8px_rgba(245,197,66,0.8)]' : 'bg-white/15'}`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </section>

          {/* Captions */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Type size={14} className="text-gold" aria-hidden="true" />
              <Eyebrow>Impact Captions</Eyebrow>
            </div>
            <TextField label="Top text" hint="Auto-wraps to 2 lines">
              <input
                className={INPUT_CLASS}
                type="text"
                value={state.topText}
                onChange={(event) => updateText('topText', event.target.value)}
                placeholder="TOP TEXT"
                maxLength={72}
                spellCheck={false}
                autoComplete="off"
              />
            </TextField>
            <TextField label="Bottom text" hint="Auto-wraps to 2 lines">
              <input
                className={INPUT_CLASS}
                type="text"
                value={state.bottomText}
                onChange={(event) => updateText('bottomText', event.target.value)}
                placeholder="BOTTOM TEXT"
                maxLength={88}
                spellCheck={false}
                autoComplete="off"
              />
            </TextField>
            <p className="text-[11.5px] leading-relaxed text-ivory/42">
              Captions render in uppercase Impact-style lettering with a heavy black outline. On preset scenes the top
              line is forged gold and the bottom line is ivory.
            </p>
          </section>

          {/* Stickers */}
          <section>
            <div className="mb-2 flex items-center gap-2">
              <Sparkles size={14} className="text-gold" aria-hidden="true" />
              <Eyebrow>Stickers</Eyebrow>
              <span className="ml-auto text-[10.5px] font-medium text-ivory/35">
                {MEME_STICKERS.length} overlays
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {MEME_STICKERS.map((sticker) => {
                const locked = Boolean(sticker.vip && !isWarlord);
                return (
                  <button
                    key={sticker.id}
                    type="button"
                    onClick={() => addSticker(sticker)}
                    title={
                      locked
                        ? 'Locked · hold 10,000+ $ARIES or enable Demo Warlord Mode'
                        : `Add ${sticker.name} sticker`
                    }
                    aria-label={`Add ${sticker.name} sticker${locked ? ' (locked, holder exclusive)' : ''}`}
                    className={`group flex flex-col overflow-hidden rounded-xl border text-left transition ${
                      locked
                        ? 'border-crimson/30 bg-[#0f0c0f] hover:border-crimson/55'
                        : 'border-white/10 bg-[#0d0d11] hover:border-gold/55 hover:bg-[#111116]'
                    }`}
                  >
                    <div className="relative w-full overflow-hidden bg-[radial-gradient(ellipse_at_center,#29262f,#0c0c10_78%)]">
                      <ThumbCanvas
                        width={200}
                        height={112}
                        drawKey={`meme-sticker-${sticker.id}${stickersReady ? '-ready' : '-loading'}`}
                        draw={STICKER_DRAWERS[sticker.id]}
                        className={
                          locked
                            ? 'opacity-45'
                            : 'opacity-95 transition group-hover:opacity-100'
                        }
                      />
                      {sticker.vip ? (
                        <span
                          className={`absolute left-2 top-2 inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                            locked
                              ? 'border-crimson/50 bg-[#1a0a0d]/92 text-[#ff9a8f]'
                              : 'border-gold/55 bg-[#1a1408]/92 text-gold'
                          }`}
                        >
                          {locked ? <Lock size={9} aria-hidden="true" /> : <Crown size={9} aria-hidden="true" />}
                          VIP
                        </span>
                      ) : null}
                    </div>
                    <span className="block p-2.5 text-[11.5px] font-semibold leading-snug text-ivory/90">
                      {sticker.name}
                      {locked ? (
                        <span className="mt-1 block text-[10.5px] font-medium leading-snug text-[#ff9a8f]/80">
                          Holder exclusive · 10,000 $ARIES
                        </span>
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedSticker && selectedStickerDef ? (
              <div className="mt-3 space-y-3.5 rounded-2xl border border-gold/20 bg-[#0d0d11] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="min-w-0 truncate text-[12px] font-semibold text-ivory/85">
                    Selected · {selectedStickerDef.name}
                  </p>
                  <button
                    type="button"
                    onClick={removeSelectedSticker}
                    className="shrink-0 rounded-md border border-crimson/35 px-2 py-1 text-[11px] font-semibold text-[#ff9a8f] transition hover:bg-crimson/15"
                  >
                    Remove
                  </button>
                </div>
                <RangeControl
                  label="Size"
                  value={Math.round(selectedSticker.scale * 100)}
                  min={20}
                  max={180}
                  onChange={(value) =>
                    patchSelectedSticker({ scale: value / 100 }, `meme-sticker-scale-${selectedSticker.id}`)
                  }
                  formatValue={(value) => `${value}%`}
                />
                <RangeControl
                  label="Rotation"
                  value={Math.round((selectedSticker.rotation * 180) / Math.PI)}
                  min={-180}
                  max={180}
                  onChange={(value) =>
                    patchSelectedSticker(
                      { rotation: (value * Math.PI) / 180 },
                      `meme-sticker-rotate-${selectedSticker.id}`,
                    )
                  }
                  formatValue={(value) => `${value}°`}
                />
                <RangeControl
                  label="Opacity"
                  value={Math.round(selectedSticker.opacity * 100)}
                  min={20}
                  max={100}
                  onChange={(value) =>
                    patchSelectedSticker({ opacity: value / 100 }, `meme-sticker-opacity-${selectedSticker.id}`)
                  }
                  formatValue={(value) => `${value}%`}
                />
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="dark"
                    size="sm"
                    icon={<FlipHorizontal2 size={14} />}
                    onClick={() => patchSelectedSticker({ flipX: !selectedSticker.flipX })}
                  >
                    Flip
                  </Button>
                  <Button
                    variant="dark"
                    size="sm"
                    icon={<Trash2 size={14} />}
                    onClick={removeSelectedSticker}
                  >
                    Delete sticker
                  </Button>
                </div>
              </div>
            ) : (
              <p className="mt-2.5 text-[11.5px] leading-relaxed text-ivory/42">
                Click a sticker to place it on the card. Drag it on the canvas to move it, then tune size, rotation,
                opacity, and flip here. VIP stickers unlock when you hold 10,000+ $ARIES or turn on Demo Warlord Mode.
              </p>
            )}
          </section>

          {/* Background image */}
          <section>
            <div className="mb-2 flex items-center gap-2">
              <ImagePlus size={14} className="text-gold" aria-hidden="true" />
              <Eyebrow>Background Image</Eyebrow>
              <span className="ml-auto text-[10.5px] font-medium text-ivory/35">Optional</span>
            </div>
            <label
              htmlFor="meme-upload"
              onDragOver={(event) => {
                event.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-3 py-4 text-center transition ${
                dragOver
                  ? 'border-gold bg-gold/[0.1]'
                  : 'border-gold/30 bg-[#0d0d11] hover:border-gold/65 hover:bg-gold/[0.05]'
              }`}
            >
              <input
                ref={fileInputRef}
                id="meme-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={onFileInput}
              />
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold/30 bg-gold/[0.08] text-gold">
                {uploading ? <Spinner size={17} /> : <Upload size={17} />}
              </span>
              <span className="mt-2 text-[12.5px] font-semibold text-ivory">
                {uploading ? 'Preparing your image…' : dragOver ? 'Drop to upload' : 'Upload a background image'}
              </span>
              <span className="mt-1 text-[11px] leading-relaxed text-ivory/45">
                JPG, PNG, or WebP · replaces the scene behind your captions
              </span>
              {state.imageDataUrl ? (
                <span className="mt-2 max-w-full truncate rounded-lg border border-gold/25 bg-gold/[0.07] px-2.5 py-1 text-[11px] font-medium text-gold">
                  Using: {state.imageName || 'Uploaded image'}
                </span>
              ) : null}
            </label>

            {state.imageDataUrl ? (
              <div className="mt-3 space-y-3.5 rounded-2xl border border-white/10 bg-[#0d0d11] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[12px] font-semibold text-ivory/85">Frame your image</p>
                  <button
                    type="button"
                    onClick={removeImage}
                    className="rounded-md border border-crimson/35 px-2 py-1 text-[11px] font-semibold text-[#ff9a8f] transition hover:bg-crimson/15"
                  >
                    Remove image
                  </button>
                </div>
                <RangeControl
                  label="Zoom"
                  value={Math.round(state.imageZoom * 100)}
                  min={100}
                  max={250}
                  onChange={(value) => updateImage({ imageZoom: value / 100 }, 'meme-zoom')}
                  formatValue={(value) => `${value}%`}
                />
                <RangeControl
                  label="Pan horizontally"
                  value={Math.round(state.imageX * 100)}
                  min={0}
                  max={100}
                  onChange={(value) => updateImage({ imageX: value / 100 }, 'meme-image-x')}
                  formatValue={(value) => `${value}%`}
                />
                <RangeControl
                  label="Pan vertically"
                  value={Math.round(state.imageY * 100)}
                  min={0}
                  max={100}
                  onChange={(value) => updateImage({ imageY: value / 100 }, 'meme-image-y')}
                  formatValue={(value) => `${value}%`}
                />
              </div>
            ) : null}
          </section>
        </div>
      </Panel>

      {/* Raid deck */}
      <Panel className="nice-scroll flex flex-col p-4 sm:p-5 lg:col-span-2 xl:sticky xl:top-[126px] xl:col-span-1 xl:max-h-[calc(100dvh-142px)] xl:self-start xl:overflow-y-auto">
        <div className="flex flex-wrap items-center gap-2">
          <Share2 size={15} className="text-gold" aria-hidden="true" />
          <Eyebrow>Raid Broadcast</Eyebrow>
          <span className="ml-auto rounded-full border border-gold/25 bg-gold/[0.07] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-gold">
            {template.caption}
          </span>
        </div>
        <h2 className="mt-2 font-display text-[22px] font-black leading-tight text-ivory">
          Copy. Post. Charge.
        </h2>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-ivory/52">
          Ready-to-post rally text for the selected card. Copy it, open X, and attach your downloaded PNG.
        </p>

        <div className="mt-4 rounded-2xl border border-gold/20 bg-[#0b0b0e] p-4">
          <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.16em]">
            <span className="text-gold/75">X Post · {template.name}</span>
            <span className={tweet.length > 280 ? 'text-[#ff8b82]' : 'text-ivory/35'}>{tweet.length}/280</span>
          </div>
          <p className="mt-3 whitespace-pre-line text-[13px] leading-relaxed text-ivory/88">{tweet}</p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
          <Button
            variant="primary"
            onClick={() => void copyTweet()}
            icon={copiedTweet ? <Check size={16} /> : <Copy size={15} />}
          >
            {copiedTweet ? 'Copied!' : 'Copy Text'}
          </Button>
          <a
            href={intentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#ff7b70]/35 bg-[linear-gradient(180deg,#c9242c_0%,#98161d_100%)] px-4 text-sm font-semibold tracking-[-0.01em] text-white shadow-[0_10px_26px_-12px_rgba(184,29,36,0.8),inset_0_1px_0_rgba(255,255,255,0.2)] transition duration-150 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            Post to X
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>

        <div className="mt-4 rounded-xl border border-white/10 bg-[#0c0c10] px-3.5 py-3 text-[11.5px] leading-relaxed text-ivory/48">
          <span className="font-semibold text-gold/85">Raid flow:</span> Download PNG → Copy Text → Post to X (or paste
          the image and text into a new post) → reply with your card and charge the timeline.
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-ivory/35">
          Hashtags in every template: <span className="text-ivory/60">#ARIES #XRPL #WarlordArmory</span>. Edit the
          post after X opens if you want to add your own rally call.
        </p>
      </Panel>
    </div>
  );
}
