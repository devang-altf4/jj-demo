"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import { computeNightStageRect } from "@/lib/nightStageGeometry";

interface MiamiFilmCanvasProps {
  /** Target normalized scroll progress (0..1) */
  targetProgressRef: MutableRefObject<number>;
  /** Output critically-damped smoothed progress (0..1) */
  smoothedProgressRef: MutableRefObject<number>;
  frameCount: number;
  frameFolder: string;
  reducedMotion?: boolean;
  /** When true, maps progress 0..1 directly across frame 0..frameCount-1 with zero dead-zone */
  directMapping?: boolean;
  /** When true, uses shared 1:1 rooftop circumference fitting across desktop & mobile */
  fitCircumference?: boolean;
  /** Fires whenever the spring-smoothed film settles on (or leaves) the exact final frame */
  onAtFinalFrameChange?: (atFinal: boolean) => void;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function frameUrl(folder: string, idx0: number): string {
  const num = String(idx0 + 1).padStart(3, "0");
  return `${folder}/frame_${num}.webp`;
}

/**
 * Zero-copy Canvas2D ImageBitmap film player:
 * - Renders the single sharpest frame (ZERO dual-frame mix ghosting/overlapping!)
 * - No WebGL texImage2D main-thread stalls — hardware ImageBitmap blits take <0.4ms
 * - Single critically-damped spring (w = 24) over native scroll for silky 60/120fps responsiveness
 * - Skips redundant redraws when idle or on the same frame
 */
export function MiamiFilmCanvas({
  targetProgressRef,
  smoothedProgressRef,
  frameCount,
  frameFolder,
  reducedMotion = false,
  directMapping = false,
  fitCircumference = false,
  onAtFinalFrameChange,
}: MiamiFilmCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onAtFinalRef = useRef(onAtFinalFrameChange);

  useEffect(() => {
    onAtFinalRef.current = onAtFinalFrameChange;
  }, [onAtFinalFrameChange]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let disposed = false;
    const bitmaps: (ImageBitmap | HTMLImageElement | null)[] = new Array(
      frameCount
    ).fill(null);
    const loadingFlags: boolean[] = new Array(frameCount).fill(false);
    let dirty = true;

    const loadFrame = async (idx: number) => {
      if (
        disposed ||
        idx < 0 ||
        idx >= frameCount ||
        loadingFlags[idx] ||
        bitmaps[idx]
      ) {
        return;
      }
      loadingFlags[idx] = true;
      try {
        const res = await fetch(frameUrl(frameFolder, idx));
        if (!res.ok || disposed) return;
        const blob = await res.blob();
        if (disposed) return;
        if (typeof createImageBitmap === "function") {
          const bmp = await createImageBitmap(blob);
          if (disposed) {
            bmp.close();
            return;
          }
          bitmaps[idx] = bmp;
        } else {
          const img = new Image();
          img.src = URL.createObjectURL(blob);
          await img.decode();
          if (!disposed) bitmaps[idx] = img;
        }
        dirty = true;
      } catch {
        loadingFlags[idx] = false;
      }
    };

    // Smart progressive loading: first & last frames immediately, then stride-8 -> stride-4 -> stride-2 -> stride-1
    const lastFrameIdx = Math.max(0, frameCount - 1);
    const queue: number[] = [0];
    const seen = new Set<number>([0]);
    if (lastFrameIdx > 0) {
      queue.push(lastFrameIdx);
      seen.add(lastFrameIdx);
    }
    for (const stride of [8, 4, 2, 1]) {
      for (let i = 0; i < frameCount; i += stride) {
        if (!seen.has(i)) {
          seen.add(i);
          queue.push(i);
        }
      }
    }

    let queueCursor = 0;
    const CONCURRENCY = directMapping ? 12 : 6;
    const pumpQueue = () => {
      while (queueCursor < queue.length && !disposed) {
        const nextIdx = queue[queueCursor++];
        if (!bitmaps[nextIdx] && !loadingFlags[nextIdx]) {
          void loadFrame(nextIdx).finally(() => {
            if (!disposed) pumpQueue();
          });
          return;
        }
      }
    };

    void loadFrame(0).finally(() => {
      for (let w = 0; w < CONCURRENCY; w++) {
        pumpQueue();
      }
    });

    const findNearest = (target: number): number => {
      const clamped = Math.max(0, Math.min(frameCount - 1, target));
      if (bitmaps[clamped]) return clamped;
      for (let offset = 1; offset < frameCount; offset++) {
        if (clamped - offset >= 0 && bitmaps[clamped - offset])
          return clamped - offset;
        if (clamped + offset < frameCount && bitmaps[clamped + offset])
          return clamped + offset;
      }
      return -1;
    };

    const resize = () => {
      // CRITICAL: Measure canvas.clientWidth/clientHeight (EXCLUDES Windows vertical scrollbar!),
      // matching NightRooftopPie's fixed inset-0 container 1:1 with zero horizontal shift!
      const dprCap = directMapping ? 2.0 : 1.25;
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      const cssW = canvas.clientWidth || document.documentElement.clientWidth;
      const cssH = canvas.clientHeight || document.documentElement.clientHeight;
      const w = Math.max(1, Math.round(cssW * dpr));
      const h = Math.max(1, Math.round(cssH * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        dirty = true;
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener("resize", resize);

    // Liquid-smooth critically-damped spring (w = 11.5 glides silkily over wheel ticks with zero stepping!)
    let springPos = clamp01(targetProgressRef.current);
    let springVel = 0;
    const OMEGA = directMapping ? 11.5 : 24.0;
    let lastDrawnIdx = -1;
    let lastDrawnScaleKey = -1;
    let wasAtFinal = false;
    let lastTs = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const targetP = reducedMotion
        ? directMapping
          ? 1
          : 0
        : clamp01(targetProgressRef.current);

      const diff0 = Math.abs(springPos - targetP);
      if (diff0 > 0.00015 || Math.abs(springVel) > 0.00015) {
        const steps = Math.max(1, Math.ceil(rawDt / 0.016));
        const h = rawDt / steps;
        for (let s = 0; s < steps; s++) {
          const diff = springPos - targetP;
          const accel = -OMEGA * OMEGA * diff - 2 * OMEGA * springVel;
          springVel += accel * h;
          springPos += springVel * h;
        }
        springPos = clamp01(springPos);
      } else {
        springPos = targetP;
        springVel = 0;
      }

      smoothedProgressRef.current = springPos;

      const filmP = directMapping
        ? springPos
        : clamp01((springPos - 0.018) / 0.96);
      const desiredIdx = Math.round(filmP * (frameCount - 1));
      const resolvedIdx = findNearest(desiredIdx);
      if (resolvedIdx < 0) return;

      // Notify parent ONLY once the spring has genuinely reached the final dead-center frame
      // (and immediately clear when scrolling back up off the final frame)
      if (onAtFinalRef.current) {
        const atFinalNow =
          reducedMotion ||
          (targetP >= 0.985 &&
            springPos >= 0.992 &&
            resolvedIdx === frameCount - 1);
        const leftFinalNow = targetP < 0.96 || springPos < 0.965;
        if (!wasAtFinal && atFinalNow) {
          wasAtFinal = true;
          onAtFinalRef.current(true);
        } else if (wasAtFinal && leftFinalNow) {
          wasAtFinal = false;
          onAtFinalRef.current(false);
        }
      }

      const vw = canvas.width;
      const vh = canvas.height;
      const stage = fitCircumference
        ? computeNightStageRect(vw, vh, springPos)
        : null;
      const scaleKey = stage ? Math.round(stage.dh) : 0;

      // Skip redraw completely when frame, canvas size, and fit scale haven't changed
      if (!dirty && resolvedIdx === lastDrawnIdx && scaleKey === lastDrawnScaleKey) {
        return;
      }

      const src = bitmaps[resolvedIdx];
      if (!src) return;

      const sw = "width" in src ? src.width : 1920;
      const sh = "height" in src ? src.height : 1080;

      let dx: number;
      let dy: number;
      let dw: number;
      let dh: number;

      if (stage) {
        dx = stage.dx;
        dy = stage.dy;
        dw = stage.dw;
        dh = stage.dh;
        if (stage.isPortraitFit) {
          ctx.fillStyle = "#05080F";
          ctx.fillRect(0, 0, vw, vh);
        }
      } else {
        const scale = Math.max(vw / sw, vh / sh);
        dw = sw * scale;
        dh = sh * scale;
        dx = (vw - dw) * 0.5;
        dy = (vh - dh) * 0.5;
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(src, dx, dy, dw, dh);

      // Soft midnight feathering when portrait mobile zooms out so edges dissolve seamlessly into #05080F
      if (stage && stage.isPortraitFit && dy > 0) {
        const feather = Math.max(24, dh * 0.14);
        const topGrad = ctx.createLinearGradient(0, dy, 0, dy + feather);
        topGrad.addColorStop(0, "#05080F");
        topGrad.addColorStop(1, "rgba(5, 8, 15, 0)");
        ctx.fillStyle = topGrad;
        ctx.fillRect(0, dy - 2, vw, feather + 2);

        const botY = dy + dh;
        const botGrad = ctx.createLinearGradient(0, botY - feather, 0, botY);
        botGrad.addColorStop(0, "rgba(5, 8, 15, 0)");
        botGrad.addColorStop(1, "#05080F");
        ctx.fillStyle = botGrad;
        ctx.fillRect(0, botY - feather, vw, feather + 2);
      }

      lastDrawnIdx = resolvedIdx;
      lastDrawnScaleKey = scaleKey;
      dirty = false;
    };

    rafId = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", resize);
      bitmaps.forEach((b) => {
        if (b && "close" in b && typeof b.close === "function") {
          b.close();
        }
      });
    };
  }, [frameCount, frameFolder, reducedMotion, directMapping, fitCircumference, smoothedProgressRef, targetProgressRef]);

  return (
    <canvas
      ref={canvasRef}
      data-miami-film-canvas="true"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full block bg-[#05080F]"
    />
  );
}
