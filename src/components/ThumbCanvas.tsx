import { memo, useEffect, useRef } from 'react';

interface ThumbCanvasProps {
  width: number;
  height: number;
  drawKey: string;
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
  className?: string;
}

/**
 * Small non-interactive canvas for preset and template thumbnails.
 * Drawing is cached by `drawKey`, so unrelated parent state changes stay cheap.
 */
export const ThumbCanvas = memo(function ThumbCanvas({
  width,
  height,
  drawKey,
  draw,
  className = '',
}: ThumbCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let active = true;

    const paint = () => {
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
      drawRef.current(ctx, width, height);
    };

    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(canvas);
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
    };
  }, [drawKey, height, width]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block w-full select-none ${className}`}
      style={{ aspectRatio: `${width} / ${height}`, pointerEvents: 'none' }}
    />
  );
});
