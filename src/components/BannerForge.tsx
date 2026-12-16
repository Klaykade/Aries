import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import {
  Clipboard,
  Crown,
  Download,
  LayoutTemplate,
  Lock,
  Move,
  Palette,
  Redo2,
  RotateCcw,
  Type,
  Undo2,
} from 'lucide-react';
import type { BackgroundId, BannerState, BannerTemplateId, Point, Rect } from '../types';
import {
  BANNER_BACKGROUNDS,
  BANNER_BACKGROUND_MAP,
  BANNER_COLORS,
  BANNER_FONTS,
  BANNER_TEMPLATES,
  BANNER_TEMPLATE_MAP,
  INITIAL_BANNER_STATE,
} from '../lib/constants';
import { useBackgroundImagesReady } from '../lib/backgrounds';
import { copyPngToClipboard, downloadBlob, renderToBlob, todayStamp } from '../lib/format';
import { useHistory } from '../hooks/useHistory';
import { useWallet } from '../lib/wallet';
import { BANNER_H, BANNER_W, drawBanner } from '../lib/render/banner';
import { drawBannerBackgroundThumbnail, drawBannerThumbnail } from '../lib/render/thumbnails';
import type { C } from '../lib/art/primitives';
import { CanvasStage } from './CanvasStage';
import { ThumbCanvas } from './ThumbCanvas';
import { useToast } from './Toast';
import { Button, Eyebrow, Panel, Segmented, Switch } from './ui';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function freshBannerState(): BannerState {
  return {
    ...INITIAL_BANNER_STATE,
    textPos: { ...INITIAL_BANNER_STATE.textPos },
  };
}


interface TextDragState {
  pointerId: number;
  startPoint: Point;
  startPos: { x: number; y: number };
  baseState: BannerState;
  moved: boolean;
}

function Field({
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

const INPUT_CLASS =
  'w-full resize-none rounded-xl border border-white/10 bg-[#0b0b0e] px-3 py-2.5 text-[13px] leading-relaxed text-ivory placeholder:text-ivory/25 transition focus:border-gold/60 focus:outline-none focus:ring-2 focus:ring-gold/15';

export function BannerForge() {
  const wallet = useWallet();
  const { notify } = useToast();
  const history = useHistory<BannerState>(freshBannerState);
  const state = history.present;

  const [safeZone, setSafeZone] = useState(false);
  const [exporting, setExporting] = useState<'download' | 'copy' | null>(null);
  const [dragCursor, setDragCursor] = useState('default');

  const boundsRef = useRef<Rect | null>(null);
  const dragRef = useRef<TextDragState | null>(null);

  const isWarlord = wallet.isWarlord;
  const backgroundsReady = useBackgroundImagesReady();
  const template = BANNER_TEMPLATE_MAP[state.templateId];
  const defaultPos = template.textPos;
  const positionIsDefault =
    Math.abs(state.textPos.x - defaultPos.x) < 0.002 && Math.abs(state.textPos.y - defaultPos.y) < 0.002;

  const activeBackgroundLocked =
    Boolean(BANNER_BACKGROUND_MAP[state.backgroundId]?.vip) && !isWarlord;
  useEffect(() => {
    // When a VIP background locks (Demo turned off or wallet disconnected), return to the free Arena scene.
    if (activeBackgroundLocked) {
      history.commit((prev) => ({ ...prev, backgroundId: 'arena' }));
    }
  }, [activeBackgroundLocked, history]);

  const draw = useCallback(
    (ctx: C, info: { preview: boolean }) => {
      void backgroundsReady;
      const bounds = drawBanner(ctx, state, {
        preview: info.preview,
        safeZone,
        isWarlord,
      });
      if (info.preview) boundsRef.current = bounds;
    },
    [state, safeZone, isWarlord, backgroundsReady],
  );

  /* ---------------------------- Dragging text ---------------------------- */

  const insideTextBounds = (point: Point): boolean => {
    const b = boundsRef.current;
    if (!b) return false;
    return point.x >= b.x - 22 && point.x <= b.x + b.w + 22 && point.y >= b.y - 18 && point.y <= b.y + b.h + 18;
  };

  const handlePointerDown = (point: Point, event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (!boundsRef.current || !insideTextBounds(point)) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startPoint: point,
      startPos: { ...state.textPos },
      baseState: state,
      moved: false,
    };
    setDragCursor('grabbing');
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Optional capture.
    }
  };

  const handlePointerMove = (point: Point, event: ReactPointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (drag && drag.pointerId === event.pointerId) {
      const dx = (point.x - drag.startPoint.x) / BANNER_W;
      const dy = (point.y - drag.startPoint.y) / BANNER_H;
      const nextPos = {
        x: clamp(drag.startPos.x + dx, 0.22, 0.84),
        y: clamp(drag.startPos.y + dy, 0.12, 0.88),
      };
      if (
        Math.abs(nextPos.x - drag.startPos.x) > 0.0005 ||
        Math.abs(nextPos.y - drag.startPos.y) > 0.0005
      ) {
        drag.moved = true;
      }
      history.preview((prev) => ({ ...prev, textPos: nextPos }));
      return;
    }
    if (dragRef.current) return;
    setDragCursor(insideTextBounds(point) ? 'grab' : 'default');
  };

  const finishDrag = (event: ReactPointerEvent<HTMLCanvasElement>, commit: boolean) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    try {
      event.currentTarget.releasePointerCapture(drag.pointerId);
    } catch {
      // Capture may already be released.
    }
    setDragCursor('default');
    if (!commit) {
      history.preview(drag.baseState);
      return;
    }
    if (drag.moved) history.commitPreview(drag.baseState);
  };

  /* ------------------------------- Controls ------------------------------- */

  const chooseTemplate = (templateId: BannerTemplateId) => {
    const next = BANNER_TEMPLATE_MAP[templateId];
    history.commit((prev) => ({
      ...prev,
      templateId,
      headline: next.headline,
      subheadline: next.subheadline,
      textPos: { ...next.textPos },
    }));
  };

  const chooseBackground = (backgroundId: BackgroundId) => {
    const locked = Boolean(BANNER_BACKGROUND_MAP[backgroundId]?.vip) && !isWarlord;
    if (locked) {
      notify('Holder exclusive. Hold 10,000+ $ARIES or turn on Demo Warlord Mode to unlock.', 'info');
      return;
    }
    history.commit((prev) => ({ ...prev, backgroundId }));
  };

  const updateField = (field: 'headline' | 'subheadline' | 'handle', value: string) => {
    history.commit((prev) => ({ ...prev, [field]: value }), { mergeKey: `banner-${field}` });
  };

  const resetPosition = () => {
    history.commit((prev) => ({
      ...prev,
      textPos: { ...BANNER_TEMPLATE_MAP[prev.templateId].textPos },
    }));
  };

  const resetCanvas = () => {
    history.commit(() => freshBannerState());
    setSafeZone(false);
    notify('Banner reset to the Forged in Fire template.', 'info');
  };

  const exportBanner = async (mode: 'download' | 'copy') => {
    if (exporting) return;
    setExporting(mode);
    try {
      const blob = await renderToBlob(
        (ctx) => {
          drawBanner(ctx, state, { preview: false, safeZone: false, isWarlord });
        },
        BANNER_W,
        BANNER_H,
      );
      if (mode === 'download') {
        downloadBlob(blob, `aries-x-banner-${state.templateId}-${todayStamp()}.png`);
        notify('X banner downloaded as a 1500 × 500 PNG.', 'success');
      } else {
        await copyPngToClipboard(blob);
        notify('Banner copied. Paste it directly into your X header or a post.', 'success');
      }
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Export failed. Try again.', 'error');
    } finally {
      setExporting(null);
    }
  };

  const exportLabel = wallet.isVerifiedWarlord
    ? 'Verified Warlord · clean export'
    : wallet.isDemoWarlord
      ? 'Demo Warlord · VIP preview export'
      : 'Public tier · corner watermark';

  return (
    <div className="grid gap-4 sm:gap-5 lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_430px]">
      {/* Canvas card */}
      <Panel className="p-2.5 sm:p-5 lg:sticky lg:top-[126px] lg:self-start">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <Eyebrow>Live Canvas</Eyebrow>
            <p className="mt-0.5 text-[12.5px] text-ivory/45">3:1 header · 1500 × 500 px · crisp PNG</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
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
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#0c0c10] py-1 pl-3 pr-2">
              <label htmlFor="banner-safe-zone" className="cursor-pointer text-[11.5px] font-semibold text-ivory/75">
                Safe-zone guide
              </label>
              <Switch
                id="banner-safe-zone"
                checked={safeZone}
                onChange={setSafeZone}
                label="Show X profile-picture safe-zone guide"
              />
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[1040px]">
          <div className="canvas-shell relative overflow-hidden rounded-2xl">
            <CanvasStage
              width={BANNER_W}
              height={BANNER_H}
              ariaLabel="X banner canvas. Drag the text block to reposition your headline, subheadline, and handle."
              draw={draw}
              cursor={dragCursor}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={(_point, event) => finishDrag(event, true)}
              onPointerCancel={(_point, event) => finishDrag(event, false)}
              onPointerLeave={() => {
                if (!dragRef.current) setDragCursor('default');
              }}
            />
          </div>
          <p className="mt-3 text-center text-[11.5px] leading-relaxed text-ivory/45">
            Drag the text block to move it · the safe-zone guide is preview-only and never appears in exports
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <Button
            variant="primary"
            className="flex-1 sm:flex-none"
            onClick={() => void exportBanner('download')}
            loading={exporting === 'download'}
            disabled={Boolean(exporting)}
            icon={<Download size={16} />}
          >
            Download PNG
          </Button>
          <Button
            variant="ghost"
            className="flex-1 sm:flex-none"
            onClick={() => void exportBanner('copy')}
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
            aria-label="Reset banner"
            title="Reset banner"
          >
            <span className="hidden sm:inline">Reset Canvas</span>
          </Button>
        </div>

        {safeZone ? (
          <div className="mx-auto mt-4 flex max-w-xl items-start gap-2.5 rounded-xl border border-gold/25 bg-gold/[0.06] px-3.5 py-2.5 text-[12px] leading-relaxed text-ivory/65">
            <Move size={15} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
            <span>
              The dashed circle on the left shows where X overlays your profile picture. Keep the headline,
              subheadline, and handle outside that zone so nothing important is covered.
            </span>
          </div>
        ) : null}
      </Panel>

      {/* Controls */}
      <Panel className="flex flex-col p-3 sm:p-4 lg:min-h-[460px]">
        <div className="space-y-6">
          {/* Backgrounds */}
          <section>
            <div className="mb-2 flex items-center gap-2">
              <LayoutTemplate size={14} className="text-gold" aria-hidden="true" />
              <Eyebrow>Background Presets</Eyebrow>
              <span className="ml-auto text-[10.5px] font-medium text-ivory/35">6 scenes · 2 VIP</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {BANNER_BACKGROUNDS.map((bg) => {
                const active = state.backgroundId === bg.id;
                const locked = Boolean(bg.vip && !isWarlord);
                return (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => chooseBackground(bg.id)}
                    aria-pressed={active}
                    title={locked ? 'Locked · hold 10,000+ $ARIES or enable Demo Warlord Mode' : `Use ${bg.name}`}
                    aria-label={`Use ${bg.name} background${locked ? ' (locked, holder exclusive)' : ''}`}
                    className={`group overflow-hidden rounded-xl border text-left transition ${
                      active
                        ? 'border-gold/65 bg-gold/[0.07] shadow-[0_0_0_1px_rgba(245,197,66,0.22)]'
                        : locked
                          ? 'border-crimson/30 bg-[#0f0c0f] hover:border-crimson/55'
                          : 'border-white/10 bg-[#0d0d11] hover:border-gold/45'
                    }`}
                  >
                    <div className="relative w-full overflow-hidden">
                      <ThumbCanvas
                        width={300}
                        height={100}
                        drawKey={`banner-bg-${bg.id}-${backgroundsReady ? 'ready' : 'loading'}`}
                        draw={(ctx, w, h) => drawBannerBackgroundThumbnail(ctx, bg.id, w, h)}
                        className={locked ? 'opacity-45' : 'opacity-95 transition group-hover:opacity-100'}
                      />
                      {bg.vip ? (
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
                      {active ? (
                        <span className="absolute right-2 top-2 rounded-full border border-gold/60 bg-[#140f05]/90 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-gold">
                          Active
                        </span>
                      ) : null}
                    </div>
                    <div className="p-2.5">
                      <p className="text-[12px] font-semibold leading-snug text-ivory/92">{bg.name}</p>
                      <p className={`mt-1 text-[10.5px] leading-snug ${locked ? 'text-[#ff9a8f]/80' : 'text-ivory/42'}`}>
                        {locked ? 'Holder exclusive · 10,000 $ARIES' : bg.tagline}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Templates */}
          <section>
            <div className="mb-2 flex items-center gap-2">
              <Type size={14} className="text-gold" aria-hidden="true" />
              <Eyebrow>Text Templates</Eyebrow>
              <span className="ml-auto text-[10.5px] font-medium text-ivory/35">3 copy presets</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
              {BANNER_TEMPLATES.map((item) => {
                const active = state.templateId === item.id;
                const previewBg: BackgroundId = activeBackgroundLocked ? 'arena' : state.backgroundId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => chooseTemplate(item.id)}
                    aria-pressed={active}
                    className={`group overflow-hidden rounded-xl border text-left transition ${
                      active
                        ? 'border-gold/65 bg-gold/[0.07] shadow-[0_0_0_1px_rgba(245,197,66,0.22)]'
                        : 'border-white/10 bg-[#0d0d11] hover:border-gold/45'
                    }`}
                  >
                    <div className="relative w-full overflow-hidden">
                      <ThumbCanvas
                        width={300}
                        height={100}
                        drawKey={`banner-${item.id}-${previewBg}-${backgroundsReady ? 'ready' : 'loading'}`}
                        draw={(ctx, w, h) => drawBannerThumbnail(ctx, item.id, previewBg, w, h)}
                      />
                      {active ? (
                        <span className="absolute right-2 top-2 rounded-full border border-gold/60 bg-[#140f05]/90 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-gold">
                          Active
                        </span>
                      ) : null}
                    </div>
                    <div className="flex items-center justify-between gap-2 p-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-semibold text-ivory/92">{item.name}</p>
                        <p className="mt-0.5 text-[10.5px] text-ivory/42">{item.eyebrow}</p>
                      </div>
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${active ? 'bg-gold shadow-[0_0_8px_rgba(245,197,66,0.8)]' : 'bg-white/15'}`}
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Copy */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Type size={14} className="text-gold" aria-hidden="true" />
              <Eyebrow>Headline &amp; Handle</Eyebrow>
            </div>
            <Field label="Headline" hint="Auto-fits up to 3 lines">
              <textarea
                className={INPUT_CLASS}
                rows={2}
                value={state.headline}
                onChange={(event) => updateField('headline', event.target.value)}
                placeholder="Forged in Fire, Crowned in Gold"
                maxLength={90}
                spellCheck={false}
              />
            </Field>
            <Field label="Subheadline" hint="Up to 2 lines">
              <textarea
                className={INPUT_CLASS}
                rows={2}
                value={state.subheadline}
                onChange={(event) => updateField('subheadline', event.target.value)}
                placeholder="The Warlord Armory · $ARIES on the XRP Ledger"
                maxLength={140}
                spellCheck={false}
              />
            </Field>
            <Field label="X Handle">
              <input
                className={INPUT_CLASS}
                type="text"
                value={state.handle}
                onChange={(event) => updateField('handle', event.target.value)}
                placeholder="@YourHandle"
                maxLength={30}
                spellCheck={false}
                autoComplete="off"
              />
            </Field>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0b0b0e] px-3 py-2.5">
              <span className="text-[11.5px] leading-snug text-ivory/48">
                Text position: <span className="font-mono text-gold/85">{Math.round(state.textPos.x * 100)}%</span>,{' '}
                <span className="font-mono text-gold/85">{Math.round(state.textPos.y * 100)}%</span> · drag on canvas
              </span>
              <button
                type="button"
                onClick={resetPosition}
                disabled={positionIsDefault}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-gold/25 px-2.5 text-[11.5px] font-semibold text-gold transition hover:bg-gold/10 disabled:cursor-not-allowed disabled:border-white/10 disabled:text-ivory/25"
              >
                <Move size={12} aria-hidden="true" />
                Reset position
              </button>
            </div>
          </section>

          {/* Style */}
          <section className="space-y-3.5">
            <div className="flex items-center gap-2">
              <Palette size={14} className="text-gold" aria-hidden="true" />
              <Eyebrow>Type &amp; Color</Eyebrow>
            </div>

            <div>
              <p className="mb-1.5 text-[12.5px] font-medium text-ivory/85">Headline font</p>
              <Segmented
                value={state.font}
                onChange={(font) => history.commit((prev) => ({ ...prev, font }))}
                ariaLabel="Headline font style"
                options={BANNER_FONTS.map((font) => ({
                  value: font.id,
                  label: (
                    <span className={font.id === 'serif' ? 'font-display font-bold tracking-wide' : 'font-black uppercase tracking-tight'}>
                      {font.label}
                    </span>
                  ),
                }))}
              />
            </div>

            <div>
              <p className="mb-1.5 text-[12.5px] font-medium text-ivory/85">Headline color</p>
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Headline color">
                {BANNER_COLORS.map((color) => {
                  const active = state.color === color.id;
                  return (
                    <button
                      key={color.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => history.commit((prev) => ({ ...prev, color: color.id }))}
                      className={`flex h-10 items-center justify-center gap-2 rounded-xl border px-2 text-[12px] font-semibold transition ${
                        active
                          ? 'border-gold/60 bg-gold/[0.1] text-ivory'
                          : 'border-white/10 bg-[#0b0b0e] text-ivory/60 hover:border-gold/35 hover:text-ivory'
                      }`}
                    >
                      <span
                        className="h-4 w-4 shrink-0 rounded-full border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
                        style={{ background: color.swatch }}
                        aria-hidden="true"
                      />
                      {color.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#0b0b0e] p-3">
              <div className="min-w-0">
                <label htmlFor="banner-shadow-switch" className="block cursor-pointer text-[13px] font-medium text-ivory/90">
                  Drop shadow
                </label>
                <p className="mt-0.5 text-[11.5px] leading-snug text-ivory/45">
                  Lifts the headline off bright lanterns and fire glow.
                </p>
              </div>
              <Switch
                id="banner-shadow-switch"
                checked={state.shadow}
                onChange={(shadow) => history.commit((prev) => ({ ...prev, shadow }))}
                label="Drop shadow"
              />
            </div>
          </section>

          <p className="rounded-xl border border-white/10 bg-[#0c0c10] px-3 py-2.5 text-[11.5px] leading-relaxed text-ivory/45">
            Every template is editable: rewrite the copy, switch between mythic serif and bold Impact, pick a color,
            then drag the text block anywhere on the banner. Exports always include the full 1500 × 500 artwork with
            no guides or selection marks.
          </p>
        </div>
      </Panel>
    </div>
  );
}
