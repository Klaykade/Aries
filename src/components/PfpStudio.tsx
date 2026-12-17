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
  ArrowDown,
  ArrowUp,
  Clipboard,
  Copy,
  Crown,
  Download,
  Flame,
  FlipHorizontal2,
  Image as ImageIcon,
  Layers,
  Lock,
  Redo2,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
} from 'lucide-react';
import type { BaseId, OverlayItem, PfpFilters, PfpState, Point, PresetId, TraitDef } from '../types';
import {
  BASES,
  INITIAL_PFP_STATE,
  PRESETS,
  TRAIT_CATEGORIES,
  TRAITS,
  TRAIT_MAP,
} from '../lib/constants';
import {
  copyPngToClipboard,
  downloadBlob,
  renderToBlob,
  todayStamp,
} from '../lib/format';
import { loadImageElement, processImageFile } from '../lib/images';
import { useHistory } from '../hooks/useHistory';
import { useLoadedImage } from '../hooks/useLoadedImage';
import { useWallet } from '../lib/wallet';
import {
  drawPfpScene,
  drawPfpSelection,
  getHandleAtPoint,
  hitTestOverlay,
} from '../lib/render/pfp';
import { drawBaseThumbnail, drawPresetThumbnail, drawTraitThumbnail } from '../lib/render/thumbnails';
import { preloadStickerImages, useStickerImagesReady } from '../lib/stickers';
import { useBackgroundImagesReady } from '../lib/backgrounds';
import { preloadBaseImages, useBaseImagesReady } from '../lib/bases';
import type { C } from '../lib/art/primitives';
import { CanvasStage } from './CanvasStage';
import { ThumbCanvas } from './ThumbCanvas';
import { useToast } from './Toast';
import { Button, Eyebrow, Panel, RangeControl, Segmented, Spinner } from './ui';

type PanelTab = 'traits' | 'base' | 'layers';
type DragMode = 'drag' | 'rotate' | 'nw' | 'ne' | 'sw' | 'se';

interface DragState {
  pointerId: number;
  mode: DragMode;
  itemId: string;
  traitId: string;
  startPoint: Point;
  startItem: OverlayItem;
  baseState: PfpState;
  startDist: number;
  startAngle: number;
  moved: boolean;
}

const EMPTY_FILTERS: PfpFilters = { brightness: 100, contrast: 100, saturation: 100, forged: false };

const PRESET_DRAWERS: Record<PresetId, (ctx: C, w: number, h: number) => void> = {
  arena: (ctx, w, h) => drawPresetThumbnail(ctx, 'arena', w, h),
  temple: (ctx, w, h) => drawPresetThumbnail(ctx, 'temple', w, h),
  forge: (ctx, w, h) => drawPresetThumbnail(ctx, 'forge', w, h),
  constellation: (ctx, w, h) => drawPresetThumbnail(ctx, 'constellation', w, h),
  throne: (ctx, w, h) => drawPresetThumbnail(ctx, 'throne', w, h),
  citadel: (ctx, w, h) => drawPresetThumbnail(ctx, 'citadel', w, h),
};

const BASE_DRAWERS: Record<BaseId, (ctx: C, w: number, h: number) => void> = {
  ivory: (ctx, w, h) => drawBaseThumbnail(ctx, 'ivory', w, h),
  obsidian: (ctx, w, h) => drawBaseThumbnail(ctx, 'obsidian', w, h),
  crimson: (ctx, w, h) => drawBaseThumbnail(ctx, 'crimson', w, h),
  azure: (ctx, w, h) => drawBaseThumbnail(ctx, 'azure', w, h),
  emerald: (ctx, w, h) => drawBaseThumbnail(ctx, 'emerald', w, h),
  amethyst: (ctx, w, h) => drawBaseThumbnail(ctx, 'amethyst', w, h),
  solar: (ctx, w, h) => drawBaseThumbnail(ctx, 'solar', w, h),
  frost: (ctx, w, h) => drawBaseThumbnail(ctx, 'frost', w, h),
};

const TRAIT_DRAWERS: Record<string, (ctx: C, w: number, h: number) => void> = Object.fromEntries(
  TRAITS.map((trait) => [trait.id, (ctx: C, w: number, h: number) => drawTraitThumbnail(ctx, trait.id, w, h)]),
);

function freshPfpState(): PfpState {
  const initial = INITIAL_PFP_STATE;
  return {
    baseId: initial.baseId,
    base:
      initial.base.kind === 'preset'
        ? { kind: 'preset', presetId: initial.base.presetId }
        : { ...initial.base },
    items: initial.items.map((item) => ({ ...item })),
    filters: { ...initial.filters },
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return `layer-${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`;
}

function ToolButton({
  label,
  onClick,
  disabled,
  children,
  className = '',
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-ivory/75 transition hover:border-gold/45 hover:text-gold disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-white/10 disabled:hover:text-ivory/75 sm:h-9 sm:w-9 ${className}`}
    >
      {children}
    </button>
  );
}

export function PfpStudio() {
  const wallet = useWallet();
  const { notify } = useToast();
  const history = useHistory<PfpState>(freshPfpState);
  const state = history.present;

  const [panel, setPanel] = useState<PanelTab>('traits');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragMode, setDragMode] = useState<DragMode | null>(null);
  const [hoverCursor, setHoverCursor] = useState('default');
  const [exporting, setExporting] = useState<'download' | 'copy' | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const stageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragRef = useRef<DragState | null>(null);

  const baseSrc = state.base.kind === 'upload' ? state.base.imageDataUrl : null;
  const baseImage = useLoadedImage(baseSrc);
  const isWarlord = wallet.isWarlord;
  const stickersReady = useStickerImagesReady();
  const backgroundsReady = useBackgroundImagesReady();
  const basesReady = useBaseImagesReady();

  const selectedItem = state.items.find((item) => item.id === selectedId) ?? null;
  const selectedDef = selectedItem ? (TRAIT_MAP[selectedItem.traitId] ?? null) : null;
  const selectedIndex = selectedItem ? state.items.findIndex((item) => item.id === selectedItem.id) : -1;
  const selectedLocked = Boolean(selectedDef?.vip && !isWarlord);
  const hiddenVipCount = state.items.filter(
    (item) => !isWarlord && Boolean(TRAIT_MAP[item.traitId]?.vip),
  ).length;
  const filters = state.filters;
  const filtersDirty =
    filters.brightness !== 100 || filters.contrast !== 100 || filters.saturation !== 100 || filters.forged;

  useEffect(() => {
    if (selectedLocked) setSelectedId(null);
  }, [selectedLocked]);

  const activeBase = state.base;
  const activePresetLocked =
    activeBase.kind === 'preset' &&
    Boolean(PRESETS.find((preset) => preset.id === activeBase.presetId)?.vip) &&
    !isWarlord;
  useEffect(() => {
    // When a VIP background locks (Demo turned off or wallet disconnected), return to the free Arena scene.
    if (activePresetLocked) {
      history.commit((prev) => ({ ...prev, base: { kind: 'preset', presetId: 'arena' } }));
    }
  }, [activePresetLocked, history]);

  /* ----------------------------- Rendering ----------------------------- */

  const draw = useCallback(
    (ctx: C, info: { preview: boolean }) => {
      void stickersReady;
      void backgroundsReady;
      void basesReady;
      drawPfpScene(ctx, state, baseImage, isWarlord);
      if (info.preview && selectedItem && selectedDef && !(selectedDef.vip && !isWarlord)) {
        const k = 1000 / Math.max(1, stageCanvasRef.current?.clientWidth ?? 620);
        drawPfpSelection(ctx, selectedItem, selectedDef, k);
      }
    },
    [state, baseImage, isWarlord, selectedItem, selectedDef, stickersReady, backgroundsReady, basesReady],
  );

  /* --------------------------- Canvas gestures --------------------------- */

  const nativeScaleOf = (canvas: HTMLCanvasElement): number => {
    const width = canvas.getBoundingClientRect().width;
    return 1000 / Math.max(1, width);
  };

  // Fingers are less precise than a mouse, so touch devices get a wider handle hit area.
  const handleHitScale = (): number =>
    typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches ? 1.6 : 1;

  const beginDrag = (
    mode: DragMode,
    item: OverlayItem,
    point: Point,
    event: ReactPointerEvent<HTMLCanvasElement>,
  ) => {
    dragRef.current = {
      pointerId: event.pointerId,
      mode,
      itemId: item.id,
      traitId: item.traitId,
      startPoint: point,
      startItem: { ...item },
      baseState: state,
      startDist: Math.max(1, Math.hypot(point.x - item.x, point.y - item.y)),
      startAngle: Math.atan2(point.y - item.y, point.x - item.x) - item.rotation,
      moved: false,
    };
    setSelectedId(item.id);
    setDragMode(mode);
    setHoverCursor(mode === 'drag' ? 'grabbing' : mode === 'rotate' ? 'grabbing' : 'nwse-resize');
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is best-effort; drag still works while the pointer stays on the canvas.
    }
  };

  const handlePointerDown = (point: Point, event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const k = nativeScaleOf(event.currentTarget);

    if (selectedItem && selectedDef && !selectedLocked) {
      const handle = getHandleAtPoint(selectedItem, selectedDef, point, k, handleHitScale());
      if (handle === 'rotate') {
        beginDrag('rotate', selectedItem, point, event);
        return;
      }
      if (handle === 'nw' || handle === 'ne' || handle === 'sw' || handle === 'se') {
        beginDrag(handle, selectedItem, point, event);
        return;
      }
      if (handle === 'body') {
        beginDrag('drag', selectedItem, point, event);
        return;
      }
    }

    for (let i = state.items.length - 1; i >= 0; i -= 1) {
      const candidate = state.items[i];
      const def = TRAIT_MAP[candidate.traitId];
      if (!def || (def.vip && !isWarlord)) continue;
      if (hitTestOverlay(candidate, def, point)) {
        beginDrag('drag', candidate, point, event);
        return;
      }
    }
    setSelectedId(null);
  };

  const handlePointerMove = (point: Point, event: ReactPointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (drag && drag.pointerId === event.pointerId) {
      let changes: Partial<OverlayItem> | null = null;

      if (drag.mode === 'drag') {
        changes = {
          x: clamp(drag.startItem.x + (point.x - drag.startPoint.x), 0, 1000),
          y: clamp(drag.startItem.y + (point.y - drag.startPoint.y), 0, 1000),
        };
      } else if (drag.mode === 'rotate') {
        let angle = Math.atan2(point.y - drag.startItem.y, point.x - drag.startItem.x) - drag.startAngle;
        if (event.shiftKey) {
          const snap = Math.PI / 12;
          angle = Math.round(angle / snap) * snap;
        }
        changes = { rotation: angle };
      } else {
        const def = TRAIT_MAP[drag.traitId];
        if (!def) return;
        const distance = Math.max(1, Math.hypot(point.x - drag.startItem.x, point.y - drag.startItem.y));
        const nextScale = clamp(drag.startItem.scale * (distance / drag.startDist), 0.1, 5);
        changes = { scale: Math.round(nextScale * 1000) / 1000 };
      }

      const next = { ...drag.startItem, ...changes };
      if (
        Math.abs(next.x - drag.startItem.x) > 0.01 ||
        Math.abs(next.y - drag.startItem.y) > 0.01 ||
        Math.abs(next.rotation - drag.startItem.rotation) > 0.0001 ||
        Math.abs(next.scale - drag.startItem.scale) > 0.0001
      ) {
        drag.moved = true;
      }
      history.preview((prev) => ({
        ...prev,
        items: prev.items.map((item) => (item.id === drag.itemId ? { ...item, ...changes } : item)),
      }));
      return;
    }

    if (dragRef.current) return;

    // Hover cursor feedback.
    const k = nativeScaleOf(event.currentTarget);
    let cursor = 'default';
    if (selectedItem && selectedDef && !selectedLocked) {
      const handle = getHandleAtPoint(selectedItem, selectedDef, point, k, handleHitScale());
      if (handle === 'rotate' || handle === 'body') cursor = 'grab';
      else if (handle) cursor = 'nwse-resize';
    }
    if (cursor === 'default') {
      for (let i = state.items.length - 1; i >= 0; i -= 1) {
        const candidate = state.items[i];
        const def = TRAIT_MAP[candidate.traitId];
        if (!def || (def.vip && !isWarlord)) continue;
        if (hitTestOverlay(candidate, def, point)) {
          cursor = 'grab';
          break;
        }
      }
    }
    setHoverCursor(cursor);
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
    setDragMode(null);
    setHoverCursor('default');
    if (!commit) {
      history.preview(drag.baseState);
      return;
    }
    if (drag.moved) history.commitPreview(drag.baseState);
  };

  const cursor = dragMode
    ? dragMode === 'drag' || dragMode === 'rotate'
      ? 'grabbing'
      : 'nwse-resize'
    : hoverCursor;

  /* ----------------------------- Trait actions ----------------------------- */

  const addTrait = (def: TraitDef) => {
    if (def.vip && !isWarlord) {
      notify('Holder exclusive. Hold 10,000+ $ARIES or turn on Demo Warlord Mode to unlock.', 'info');
      return;
    }
    const item: OverlayItem = {
      id: makeId(),
      traitId: def.id,
      x: def.initial.x * 1000,
      y: def.initial.y * 1000,
      scale: def.initial.scale,
      rotation: 0,
      flipX: false,
      opacity: 1,
    };
    history.commit((prev) => ({ ...prev, items: [...prev.items, item] }));
    setSelectedId(item.id);
    notify(`${def.name} added. Drag it into place.`, 'success');
  };

  const patchSelected = (changes: Partial<OverlayItem>, mergeKey?: string) => {
    if (!selectedItem) return;
    history.commit(
      (prev) => ({
        ...prev,
        items: prev.items.map((item) => (item.id === selectedItem.id ? { ...item, ...changes } : item)),
      }),
      mergeKey ? { mergeKey } : undefined,
    );
  };

  const moveLayer = (id: string, direction: 1 | -1) => {
    history.commit((prev) => {
      const index = prev.items.findIndex((item) => item.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= prev.items.length) return prev;
      const items = [...prev.items];
      const [moving] = items.splice(index, 1);
      items.splice(target, 0, moving);
      return { ...prev, items };
    });
  };

  const duplicateSelected = () => {
    if (!selectedItem || !selectedDef) return;
    if (selectedDef.vip && !isWarlord) return;
    const clone: OverlayItem = {
      ...selectedItem,
      id: makeId(),
      x: clamp(selectedItem.x + 26, 0, 1000),
      y: clamp(selectedItem.y + 26, 0, 1000),
    };
    history.commit((prev) => {
      const index = prev.items.findIndex((item) => item.id === selectedItem.id);
      const items = [...prev.items];
      items.splice(index + 1, 0, clone);
      return { ...prev, items };
    });
    setSelectedId(clone.id);
  };

  const removeSelected = () => {
    if (!selectedItem) return;
    history.commit((prev) => ({ ...prev, items: prev.items.filter((item) => item.id !== selectedItem.id) }));
    setSelectedId(null);
  };

  /* ------------------------------ Base actions ------------------------------ */

  const choosePreset = (presetId: PresetId) => {
    const locked = Boolean(PRESETS.find((preset) => preset.id === presetId)?.vip) && !isWarlord;
    if (locked) {
      notify('Holder exclusive. Hold 10,000+ $ARIES or turn on Demo Warlord Mode to unlock.', 'info');
      return;
    }
    history.commit((prev) => ({ ...prev, base: { kind: 'preset', presetId } }));
  };

  const chooseBase = (baseId: BaseId) => {
    history.commit((prev) => ({ ...prev, baseId }));
  };

  const handleFile = async (file: File) => {
    setUploading(true);
    try {
      const processed = await processImageFile(file, 1600);
      history.commit((prev) => ({
        ...prev,
        base: { kind: 'upload', imageDataUrl: processed.dataUrl, imageName: processed.name },
      }));
      notify(`${processed.name} loaded. Stack your traits on top.`, 'success');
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

  const updateFilters = (patch: Partial<PfpFilters>, mergeKey?: string) => {
    history.commit(
      (prev) => ({ ...prev, filters: { ...prev.filters, ...patch } }),
      mergeKey ? { mergeKey } : undefined,
    );
  };

  /* -------------------------------- Actions -------------------------------- */

  const resetCanvas = () => {
    history.commit(() => freshPfpState());
    setSelectedId(null);
    notify('Canvas reset to the Obsidian Arena starter.', 'info');
  };

  const exportPfp = async (mode: 'download' | 'copy') => {
    if (exporting) return;
    setExporting(mode);
    try {
      let image: HTMLImageElement | null = null;
      if (state.base.kind === 'upload') {
        image = await loadImageElement(state.base.imageDataUrl);
      }
      await preloadStickerImages();
      await preloadBaseImages();
      const blob = await renderToBlob(
        (ctx) => {
          drawPfpScene(ctx, state, image, isWarlord);
        },
        1000,
        1000,
      );
      if (mode === 'download') {
        downloadBlob(blob, `aries-warlord-pfp-${todayStamp()}.png`);
        notify('PFP downloaded as a 1000 × 1000 PNG.', 'success');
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

  const exportLabel = wallet.isVerifiedWarlord
    ? 'Verified Warlord · clean export'
    : wallet.isDemoWarlord
      ? 'Demo Warlord · VIP preview export'
      : 'Public tier · corner watermark';

  /* --------------------------------- Render --------------------------------- */

  return (
    <div className="grid gap-4 sm:gap-5 lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_430px]">
      {/* Canvas card */}
      <Panel className="p-2.5 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div>
            <Eyebrow>Live Canvas</Eyebrow>
            <p className="mt-0.5 text-[12.5px] text-ivory/45">1:1 square · 1000 × 1000 px · transparent-safe PNG</p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider ${
              wallet.isWarlord
                ? 'border-gold/40 bg-gold/[0.09] text-gold'
                : 'border-white/10 bg-white/[0.03] text-ivory/50'
            }`}
          >
            {wallet.isWarlord ? <Crown size={11} aria-hidden="true" /> : <Lock size={10} aria-hidden="true" />}
            {exportLabel}
          </span>
        </div>

        <div className="mx-auto w-full max-w-[640px] xl:max-w-[700px]">
          <div className="canvas-shell relative overflow-hidden rounded-2xl">
            <CanvasStage
              width={1000}
              height={1000}
              exposeRef={stageCanvasRef}
              ariaLabel="PFP canvas. Drag traits to move, use corner handles to resize, and the round handle to rotate."
              draw={draw}
              cursor={cursor}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={(_point, event) => finishDrag(event, true)}
              onPointerCancel={(_point, event) => finishDrag(event, false)}
              onPointerLeave={() => {
                if (!dragRef.current) setHoverCursor('default');
              }}
            />
          </div>
          <p className="mt-3 px-2 text-center text-[11.5px] leading-relaxed text-ivory/45">
            Drag to move · corner handles resize · round handle rotates
            <span className="hidden sm:inline"> · hold Shift to snap to 15°</span>
          </p>
          {hiddenVipCount > 0 ? (
            <p className="mx-auto mt-2 max-w-md rounded-lg border border-crimson/30 bg-crimson/[0.08] px-3 py-1.5 text-center text-[11.5px] leading-snug text-[#ffb0a9]">
              {hiddenVipCount} holder-only {hiddenVipCount === 1 ? 'trait is' : 'traits are'} hidden. Unlock Verified
              Warlord or turn on Demo Warlord Mode to show {hiddenVipCount === 1 ? 'it' : 'them'}.
            </p>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <Button
            variant="primary"
            className="flex-1 sm:flex-none"
            onClick={() => void exportPfp('download')}
            loading={exporting === 'download'}
            disabled={Boolean(exporting)}
            icon={<Download size={16} />}
          >
            Download PNG
          </Button>
          <Button
            variant="ghost"
            className="flex-1 sm:flex-none"
            onClick={() => void exportPfp('copy')}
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

        {selectedItem && selectedDef ? (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-gold/15 bg-[#0c0c10] p-2.5">
            <span className="mr-1 inline-flex max-w-[220px] items-center gap-1.5 px-1.5 text-[12px] font-semibold text-ivory/80">
              <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" aria-hidden="true" />
              <span className="truncate">{selectedDef.name}</span>
            </span>
            <ToolButton label="Flip horizontally" onClick={() => patchSelected({ flipX: !selectedItem.flipX })}>
              <FlipHorizontal2 size={15} />
            </ToolButton>
            <ToolButton
              label="Bring forward"
              onClick={() => moveLayer(selectedItem.id, 1)}
              disabled={selectedIndex >= state.items.length - 1}
            >
              <ArrowUp size={15} />
            </ToolButton>
            <ToolButton
              label="Send backward"
              onClick={() => moveLayer(selectedItem.id, -1)}
              disabled={selectedIndex <= 0}
            >
              <ArrowDown size={15} />
            </ToolButton>
            <ToolButton label="Duplicate layer" onClick={duplicateSelected}>
              <Copy size={14} />
            </ToolButton>
            <ToolButton
              label="Delete layer"
              onClick={removeSelected}
              className="hover:border-crimson/60 hover:text-[#ff9188]"
            >
              <Trash2 size={15} />
            </ToolButton>
          </div>
        ) : null}
      </Panel>

      {/* Controls */}
      <Panel className="flex flex-col p-3 sm:p-4 lg:sticky lg:top-[126px] lg:min-h-[460px] lg:max-h-[calc(100dvh-142px)]">
        <Segmented<PanelTab>
          value={panel}
          onChange={setPanel}
          ariaLabel="PFP controls"
          options={[
            {
              value: 'traits',
              label: (
                <>
                  <Sparkles size={14} aria-hidden="true" /> Traits
                </>
              ),
            },
            {
              value: 'base',
              label: (
                <>
                  <SlidersHorizontal size={14} aria-hidden="true" /> Base &amp; FX
                </>
              ),
            },
            {
              value: 'layers',
              label: (
                <>
                  <Layers size={14} aria-hidden="true" /> Layers
                </>
              ),
            },
          ]}
        />

        <div className="nice-scroll mt-3 min-h-0 flex-1 pr-1 lg:overflow-y-auto">
          {panel === 'traits' ? (
            <div className="space-y-5">
              {TRAIT_CATEGORIES.map((category) => {
                const traits = TRAITS.filter((trait) => trait.category === category);
                return (
                  <div key={category}>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <Eyebrow>{category}</Eyebrow>
                      <span className="text-[10.5px] font-medium text-ivory/35">
                        {traits.length} {category === 'Stickers' ? 'stickers' : 'traits'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {traits.map((trait) => {
                        const locked = Boolean(trait.vip && !isWarlord);
                        const active = state.items.some((item) => item.traitId === trait.id);
                        return (
                          <button
                            key={trait.id}
                            type="button"
                            onClick={() => addTrait(trait)}
                            title={locked ? 'Locked · hold 10,000+ $ARIES or enable Demo Warlord Mode' : `Add ${trait.name}`}
                            aria-label={`Add ${trait.name}${locked ? ' (locked, holder exclusive)' : ''}`}
                            className={`group relative flex flex-col overflow-hidden rounded-xl border text-left transition ${
                              locked
                                ? 'border-crimson/30 bg-[#0f0c0f] hover:border-crimson/55'
                                : 'border-white/10 bg-[#0d0d11] hover:border-gold/55 hover:bg-[#111116]'
                            } ${active ? 'ring-1 ring-gold/35' : ''}`}
                          >
                            <div className="relative w-full overflow-hidden bg-[radial-gradient(ellipse_at_center,#29262f,#0c0c10_78%)]">
                              <ThumbCanvas
                                width={200}
                                height={124}
                                drawKey={`trait-${trait.id}${trait.imageUrl ? (stickersReady ? '-ready' : '-loading') : ''}`}
                                draw={TRAIT_DRAWERS[trait.id]}
                                className={locked ? 'opacity-45' : 'opacity-95 transition group-hover:opacity-100'}
                              />
                              {trait.vip ? (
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
                              {active && !locked ? (
                                <span
                                  className="absolute right-2 top-2 h-2 w-2 rounded-full bg-gold shadow-[0_0_8px_rgba(245,197,66,0.85)]"
                                  aria-hidden="true"
                                />
                              ) : null}
                            </div>
                            <div className="flex flex-1 flex-col p-2.5">
                              <span className="text-[12.5px] font-semibold leading-snug text-ivory/92">
                                {trait.name}
                              </span>
                              <span
                                className={`mt-1 text-[11px] leading-snug ${locked ? 'text-[#ff9a8f]/80' : 'text-ivory/42'}`}
                              >
                                {locked ? 'Holder exclusive · 10,000 $ARIES' : trait.hint}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
              <p className="rounded-xl border border-white/10 bg-[#0c0c10] px-3 py-2.5 text-[11.5px] leading-relaxed text-ivory/45">
                Click any trait or sticker to add it to the top layer. With a layer selected, use the handles on the
                canvas or the controls below the canvas to flip, reorder, duplicate, or delete.
              </p>
            </div>
          ) : null}

          {panel === 'base' ? (
            <div className="space-y-5">
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <Eyebrow>Character Bases</Eyebrow>
                  <span className="text-[10.5px] font-medium text-ivory/35">8 bases · in front of background</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {BASES.map((base) => {
                    const active = state.baseId === base.id;
                    return (
                      <button
                        key={base.id}
                        type="button"
                        onClick={() => chooseBase(base.id)}
                        aria-pressed={active}
                        title={`Use ${base.name} base`}
                        aria-label={`Use ${base.name} base`}
                        className={`group overflow-hidden rounded-xl border text-left transition ${
                          active
                            ? 'border-gold/65 bg-gold/[0.07] shadow-[0_0_0_1px_rgba(245,197,66,0.25)]'
                            : 'border-white/10 bg-[#0d0d11] hover:border-gold/45'
                        }`}
                      >
                        <div className="relative w-full overflow-hidden">
                          <ThumbCanvas
                            width={200}
                            height={160}
                            drawKey={`base-${base.id}-${basesReady ? 'ready' : 'loading'}`}
                            draw={BASE_DRAWERS[base.id]}
                            className="opacity-95 transition group-hover:opacity-100"
                          />
                          {active ? (
                            <span className="absolute right-2 top-2 rounded-full border border-gold/60 bg-[#140f05]/90 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-gold">
                              Active
                            </span>
                          ) : null}
                        </div>
                        <div className="p-2.5">
                          <p className="text-[12px] font-semibold leading-snug text-ivory/92">{base.name}</p>
                          <p className="mt-1 text-[10.5px] leading-snug text-ivory/42">{base.tagline}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <Eyebrow>Background Presets</Eyebrow>
                  <span className="text-[10.5px] font-medium text-ivory/35">6 scenes · 2 VIP</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {PRESETS.map((preset) => {
                    const active = state.base.kind === 'preset' && state.base.presetId === preset.id;
                    const locked = Boolean(preset.vip && !isWarlord);
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => choosePreset(preset.id)}
                        aria-pressed={active}
                        title={locked ? 'Locked · hold 10,000+ $ARIES or enable Demo Warlord Mode' : `Use ${preset.name}`}
                        aria-label={`Use ${preset.name} background${locked ? ' (locked, holder exclusive)' : ''}`}
                        className={`group overflow-hidden rounded-xl border text-left transition ${
                          active
                            ? 'border-gold/65 bg-gold/[0.07] shadow-[0_0_0_1px_rgba(245,197,66,0.25)]'
                            : locked
                              ? 'border-crimson/30 bg-[#0f0c0f] hover:border-crimson/55'
                              : 'border-white/10 bg-[#0d0d11] hover:border-gold/45'
                        }`}
                      >
                        <div className="relative w-full overflow-hidden">
                          <ThumbCanvas
                            width={200}
                            height={200}
                            drawKey={`preset-${preset.id}-${backgroundsReady ? 'ready' : 'loading'}`}
                            draw={PRESET_DRAWERS[preset.id]}
                            className={locked ? 'opacity-45' : 'opacity-95 transition group-hover:opacity-100'}
                          />
                          {preset.vip ? (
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
                          <p className="text-[12px] font-semibold leading-snug text-ivory/92">{preset.name}</p>
                          <p
                            className={`mt-1 text-[10.5px] leading-snug ${locked ? 'text-[#ff9a8f]/80' : 'text-ivory/42'}`}
                          >
                            {locked ? 'Holder exclusive · 10,000 $ARIES' : preset.tagline}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <Eyebrow className="mb-2">Your Image</Eyebrow>
                <label
                  htmlFor="pfp-upload"
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={onDrop}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-5 text-center transition ${
                    dragOver
                      ? 'border-gold bg-gold/[0.1]'
                      : 'border-gold/30 bg-[#0d0d11] hover:border-gold/65 hover:bg-gold/[0.05]'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    id="pfp-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={onFileInput}
                  />
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold/30 bg-gold/[0.08] text-gold">
                    {uploading ? <Spinner size={18} /> : dragOver ? <ImageIcon size={18} /> : <Upload size={18} />}
                  </span>
                  <span className="mt-2.5 text-[13px] font-semibold text-ivory">
                    {uploading ? 'Preparing your image…' : dragOver ? 'Drop to upload' : 'Upload a custom image'}
                  </span>
                  <span className="mt-1 text-[11.5px] leading-relaxed text-ivory/45">
                    Click or drag a JPG, PNG, or WebP here · up to 18 MB
                  </span>
                  {state.base.kind === 'upload' ? (
                    <span className="mt-2 max-w-full truncate rounded-lg border border-gold/25 bg-gold/[0.07] px-2.5 py-1 text-[11px] font-medium text-gold">
                      Using: {state.base.imageName}
                    </span>
                  ) : null}
                </label>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0d0d11] p-3.5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <Eyebrow>Image Filters</Eyebrow>
                  <button
                    type="button"
                    onClick={() => updateFilters({ ...EMPTY_FILTERS })}
                    disabled={!filtersDirty}
                    className="text-[11px] font-semibold text-gold/80 transition hover:text-gold disabled:cursor-not-allowed disabled:text-ivory/25"
                  >
                    Reset filters
                  </button>
                </div>
                <div className="space-y-3.5">
                  <RangeControl
                    label="Brightness"
                    value={filters.brightness}
                    min={50}
                    max={150}
                    onChange={(value) => updateFilters({ brightness: value }, 'pfp-brightness')}
                    formatValue={(value) => `${value}%`}
                  />
                  <RangeControl
                    label="Contrast"
                    value={filters.contrast}
                    min={50}
                    max={150}
                    onChange={(value) => updateFilters({ contrast: value }, 'pfp-contrast')}
                    formatValue={(value) => `${value}%`}
                  />
                  <RangeControl
                    label="Saturation"
                    value={filters.saturation}
                    min={0}
                    max={200}
                    onChange={(value) => updateFilters({ saturation: value }, 'pfp-saturation')}
                    formatValue={(value) => `${value}%`}
                  />
                </div>

                <button
                  type="button"
                  aria-pressed={filters.forged}
                  onClick={() => updateFilters({ forged: !filters.forged })}
                  className={`mt-4 flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition ${
                    filters.forged
                      ? 'border-gold/55 bg-[linear-gradient(120deg,rgba(245,197,66,0.16),rgba(184,29,36,0.12))]'
                      : 'border-white/10 bg-[#0a0a0d] hover:border-gold/35'
                  }`}
                >
                  <span className="flex min-w-0 items-start gap-2.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                        filters.forged
                          ? 'border-gold/50 bg-gold/15 text-gold'
                          : 'border-white/10 bg-white/[0.03] text-ivory/55'
                      }`}
                    >
                      <Flame size={17} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13px] font-semibold text-ivory">
                        Forged in Gold &amp; Fire
                      </span>
                      <span className="mt-0.5 block text-[11.5px] leading-snug text-ivory/48">
                        One-click color grade: warm gold highlights, deep shadows, molten ember glow.
                      </span>
                    </span>
                  </span>
                  <span
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition ${
                      filters.forged ? 'border-[#FFE7A0]/70 bg-gold' : 'border-white/15 bg-white/[0.06]'
                    }`}
                    aria-hidden="true"
                  >
                    <span
                      className={`inline-block h-[18px] w-[18px] rounded-full transition-transform ${
                        filters.forged ? 'translate-x-[22px] bg-[#1a1305]' : 'translate-x-[2px] bg-[#9CA3AF]'
                      }`}
                    />
                  </span>
                </button>
              </div>
            </div>
          ) : null}

          {panel === 'layers' ? (
            <div>
              {state.items.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gold/25 bg-[#0d0d11] px-4 py-8 text-center">
                  <p className="text-sm font-semibold text-ivory/80">No trait layers yet</p>
                  <p className="mx-auto mt-1 max-w-xs text-[12px] leading-relaxed text-ivory/45">
                    Open Traits and click a crown, pair of eyes, or armor piece to add your first overlay.
                  </p>
                  <Button variant="ghost" size="sm" className="mt-4" onClick={() => setPanel('traits')}>
                    Browse traits
                  </Button>
                </div>
              ) : (
                <>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <Eyebrow>Layer Stack</Eyebrow>
                    <span className="text-[10.5px] font-medium text-ivory/35">Top layer first</span>
                  </div>
                  <div className="space-y-2">
                    {state.items
                      .map((item, index) => ({ item, index }))
                      .reverse()
                      .map(({ item, index }) => {
                        const def = TRAIT_MAP[item.traitId];
                        const locked = Boolean(def?.vip && !isWarlord);
                        const active = item.id === selectedId;
                        return (
                          <div
                            key={item.id}
                            className={`flex items-center gap-1 rounded-xl border transition ${
                              active
                                ? 'border-gold/55 bg-gold/[0.08]'
                                : 'border-white/10 bg-[#0d0d11] hover:border-gold/30'
                            } ${locked ? 'opacity-65' : ''}`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                if (locked) {
                                  notify('Holder exclusive. Unlock Verified Warlord or enable Demo Warlord Mode.', 'info');
                                  return;
                                }
                                setSelectedId(item.id);
                              }}
                              className="flex min-w-0 flex-1 items-center gap-2.5 rounded-l-xl p-2.5 text-left"
                            >
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gold/20 bg-[#08080b] font-mono text-[10px] text-gold/80">
                                {String(index + 1).padStart(2, '0')}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-[12.5px] font-semibold text-ivory/90">
                                  {def?.name ?? item.traitId}
                                </span>
                                <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-wider text-ivory/38">
                                  {locked ? 'VIP · Locked' : active ? 'Selected' : 'Click to select'}
                                </span>
                              </span>
                              {locked ? <Lock size={13} className="shrink-0 text-[#ff9a8f]" aria-hidden="true" /> : null}
                            </button>
                            <div className="flex shrink-0 items-center gap-0.5 pr-2">
                              <button
                                type="button"
                                title="Bring forward"
                                aria-label={`Bring ${def?.name ?? 'layer'} forward`}
                                disabled={index >= state.items.length - 1}
                                onClick={() => moveLayer(item.id, 1)}
                                className="flex h-9 w-9 items-center justify-center rounded-md text-ivory/50 transition hover:bg-white/[0.06] hover:text-gold disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-ivory/50 sm:h-7 sm:w-7"
                              >
                                <ArrowUp size={14} />
                              </button>
                              <button
                                type="button"
                                title="Send backward"
                                aria-label={`Send ${def?.name ?? 'layer'} backward`}
                                disabled={index <= 0}
                                onClick={() => moveLayer(item.id, -1)}
                                className="flex h-9 w-9 items-center justify-center rounded-md text-ivory/50 transition hover:bg-white/[0.06] hover:text-gold disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-ivory/50 sm:h-7 sm:w-7"
                              >
                                <ArrowDown size={14} />
                              </button>
                              <button
                                type="button"
                                title="Delete layer"
                                aria-label={`Delete ${def?.name ?? 'layer'}`}
                                onClick={() => {
                                  history.commit((prev) => ({
                                    ...prev,
                                    items: prev.items.filter((entry) => entry.id !== item.id),
                                  }));
                                  if (selectedId === item.id) setSelectedId(null);
                                }}
                                className="flex h-9 w-9 items-center justify-center rounded-md text-ivory/50 transition hover:bg-crimson/15 hover:text-[#ff9188] sm:h-7 sm:w-7"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>

                  {selectedItem && selectedDef ? (
                    <div className="mt-4 rounded-2xl border border-gold/20 bg-[#0d0d11] p-3.5">
                      <p className="text-[12px] font-semibold text-ivory/85">Selected · {selectedDef.name}</p>
                      <div className="mt-3">
                        <RangeControl
                          label="Opacity"
                          value={Math.round(selectedItem.opacity * 100)}
                          min={20}
                          max={100}
                          onChange={(value) => patchSelected({ opacity: value / 100 }, `pfp-opacity-${selectedItem.id}`)}
                          formatValue={(value) => `${value}%`}
                        />
                      </div>
                      <p className="mt-2 text-[11px] leading-relaxed text-ivory/40">
                        Position {Math.round(selectedItem.x)}, {Math.round(selectedItem.y)} · Scale{' '}
                        {Math.round(selectedItem.scale * 100)}% · Rotation{' '}
                        {Math.round((selectedItem.rotation * 180) / Math.PI)}°
                      </p>
                    </div>
                  ) : (
                    <p className="mt-3 rounded-xl border border-white/10 bg-[#0c0c10] px-3 py-2.5 text-[11.5px] leading-relaxed text-ivory/45">
                      Select a layer to adjust its opacity and see its live transform values.
                    </p>
                  )}
                </>
              )}
            </div>
          ) : null}
        </div>
      </Panel>
    </div>
  );
}
