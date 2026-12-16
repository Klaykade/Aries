import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent, type RefObject } from 'react';
import type { Point } from '../types';
import type { C } from '../lib/art/primitives';

interface CanvasStageProps {
  width: number;
  height: number;
  ariaLabel: string;
  draw: (ctx: C, info: { width: number; height: number; preview: boolean }) => void;
  exposeRef?: RefObject<HTMLCanvasElement | null>;
  className?: string;
  cursor?: string;
  /** Defaults to 'none' for interactive canvases and 'auto' for display-only canvases. */
  touchAction?: 'none' | 'auto' | 'pan-y' | 'pan-x';
  onPointerDown?: (point: Point, event: ReactPointerEvent<HTMLCanvasElement>) => void;
  onPointerMove?: (point: Point, event: ReactPointerEvent<HTMLCanvasElement>) => void;
  onPointerUp?: (point: Point, event: ReactPointerEvent<HTMLCanvasElement>) => void;
  onPointerCancel?: (point: Point, event: ReactPointerEvent<HTMLCanvasElement>) => void;
  onPointerLeave?: () => void;
}

/**
 * Responsive, high-DPI preview canvas. The draw callback always works in native
 * canvas units (for example 1000x1000), so export and preview share one renderer.
 */
export function CanvasStage({
  width,
  height,
  ariaLabel,
  draw,
  exposeRef,
  className = '',
  cursor = 'default',
  touchAction,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onPointerLeave,
}: CanvasStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;

  const setCanvasNode = useCallback(
    (node: HTMLCanvasElement | null) => {
      canvasRef.current = node;
      if (exposeRef) exposeRef.current = node;
    },
    [exposeRef],
  );

  const paint = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cssWidth = canvas.clientWidth;
    if (cssWidth <= 0) return;
    const cssHeight = (cssWidth * height) / width;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const backingWidth = Math.max(1, Math.round(cssWidth * dpr));
    const backingHeight = Math.max(1, Math.round(cssHeight * dpr));

    if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
      canvas.width = backingWidth;
      canvas.height = backingHeight;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, backingWidth, backingHeight);
    ctx.setTransform(backingWidth / width, 0, 0, backingHeight / height, 0, 0);
    drawRef.current(ctx, { width, height, preview: true });
  }, [height, width]);

  useEffect(() => {
    paint();
  }, [draw, paint]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => paint());
    observer.observe(canvas);
    window.addEventListener('resize', paint);
    let active = true;
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready
        .then(() => {
          if (active) paint();
        })
        .catch(() => undefined);
    }
    return () => {
      active = false;
      observer.disconnect();
      window.removeEventListener('resize', paint);
    };
  }, [paint]);

  const toPoint = (event: ReactPointerEvent<HTMLCanvasElement>): Point => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / Math.max(1, rect.width)) * width,
      y: ((event.clientY - rect.top) / Math.max(1, rect.height)) * height,
    };
  };

  return (
    <canvas
      ref={setCanvasNode}
      role="img"
      aria-label={ariaLabel}
      className={`block w-full select-none ${className}`}
      style={{
        aspectRatio: `${width} / ${height}`,
        touchAction: touchAction ?? (onPointerDown || onPointerMove ? 'none' : 'auto'),
        cursor,
      }}
      onPointerDown={onPointerDown ? (event) => onPointerDown(toPoint(event), event) : undefined}
      onPointerMove={onPointerMove ? (event) => onPointerMove(toPoint(event), event) : undefined}
      onPointerUp={onPointerUp ? (event) => onPointerUp(toPoint(event), event) : undefined}
      onPointerCancel={
        onPointerCancel ? (event) => onPointerCancel(toPoint(event), event) : undefined
      }
      onPointerLeave={onPointerLeave}
      onContextMenu={(event) => event.preventDefault()}
    />
  );
}
