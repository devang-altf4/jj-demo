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
  /** Optional lightweight mobile/iOS sequence preventing WebKit Jetsam OOM crashes */
  mobileFrameCount?: number;
  mobileFrameFolder?: string;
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

function detectMobileOrIOS(): boolean {
  if (typeof window === "undefined") return false;
  const ua = navigator.userAgent || "";
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return isIOS || window.innerWidth < 768;
}

/**
 * Memory-safe Canvas2D ImageBitmap film player:
 * - Uses lightweight 768x432 sequence on mobile/iOS (~2.5MB total) & full 1920x1080 on desktop.
 * - Two-tier cache: compressed Blobs in RAM + bounded LRU window of decoded GPU ImageBitmaps
 *   (evicts & .close()s distant frames -> <30MB peak GPU RAM on iOS Safari, preventing Jetsam OOM crashes!).
 * - Critically-damped spring over native scroll for silky 60/120fps responsiveness.
 */
export function MiamiFilmCanvas({
  targetProgressRef,
  smoothedProgressRef,
  frameCount,
  frameFolder,
  mobileFrameCount,
  mobileFrameFolder,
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

    const useMobileAssets =
      Boolean(mobileFrameFolder && mobileFrameCount) && detectMobileOrIOS();
    const activeFolder =
      useMobileAssets && mobileFrameFolder ? mobileFrameFolder : frameFolder;
    const activeCount =
      useMobileAssets && mobileFrameCount ? mobileFrameCount : frameCount;
    const lastFrameIdx = Math.max(0, activeCount - 1);

    // Bounded GPU bitmap budget: <=20 bitmaps on mobile/iOS (<27MB GPU RAM), <=40 on desktop
    const MAX_GPU_BITMAPS = useMobileAssets ? 20 : 40;
    const DECODE_WINDOW_RADIUS = useMobileAssets ? 7 : 14;
    const FETCH_CONCURRENCY = useMobileAssets ? 4 : 10;

    let disposed = false;
    const blobs: (Blob | null)[] = new Array(activeCount).fill(null);
    const fetching: boolean[] = new Array(activeCount).fill(false);
    const decoding: boolean[] = new Array(activeCount).fill(false);
    const bitmaps = new Map<number, ImageBitmap | HTMLImageElement>();
    const objectUrls = new Map<number, string>();

    let currentFocusIdx = reducedMotion && directMapping ? lastFrameIdx : 0;
    let dirty = true;

    const releaseBitmap = (idx: number) => {
      const bmp = bitmaps.get(idx);
      if (bmp) {
        if ("close" in bmp && typeof bmp.close === "function") {
          bmp.close();
        }
        bitmaps.delete(idx);
      }
      const objUrl = objectUrls.get(idx);
      if (objUrl) {
        URL.revokeObjectURL(objUrl);
        objectUrls.delete(idx);
      }
    };

    const evictIfNeeded = () => {
      if (bitmaps.size <= MAX_GPU_BITMAPS) return;
      // Evict frames farthest from currentFocusIdx (always preserve frame 0 and lastFrameIdx)
      const candidates = Array.from(bitmaps.keys())
        .filter((i) => i !== 0 && i !== lastFrameIdx && i !== currentFocusIdx)
        .sort(
          (a, b) =>
            Math.abs(b - currentFocusIdx) - Math.abs(a - currentFocusIdx)
        );
      while (bitmaps.size > MAX_GPU_BITMAPS && candidates.length > 0) {
        const victim = candidates.shift();
        if (victim !== undefined) releaseBitmap(victim);
      }
    };

    const decodeFromBlob = async (idx: number) => {
      if (disposed || bitmaps.has(idx) || decoding[idx]) return;
      const blob = blobs[idx];
      if (!blob) return;
      decoding[idx] = true;
      try {
        if (typeof createImageBitmap === "function") {
          const bmp = await createImageBitmap(blob);
          if (disposed) {
            bmp.close();
            return;
          }
          bitmaps.set(idx, bmp);
        } else {
          const url = URL.createObjectURL(blob);
          const img = new Image();
          img.src = url;
          await img.decode();
          if (disposed) {
            URL.revokeObjectURL(url);
            return;
          }
          bitmaps.set(idx, img);
          objectUrls.set(idx, url);
        }
        evictIfNeeded();
        dirty = true;
      } catch {
        // Ignore transient decode failure
      } finally {
        decoding[idx] = false;
      }
    };

    const fetchFrame = async (idx: number, decodeImmediately: boolean) => {
      if (disposed || idx < 0 || idx >= activeCount) return;
      if (blobs[idx]) {
        if (decodeImmediately && !bitmaps.has(idx)) {
          void decodeFromBlob(idx);
        }
        return;
      }
      if (fetching[idx]) return;
      fetching[idx] = true;
      try {
        const res = await fetch(frameUrl(activeFolder, idx));
        if (!res.ok || disposed) return;
        const blob = await res.blob();
        if (disposed) return;
        blobs[idx] = blob;
        const inWindow =
          decodeImmediately ||
          idx === 0 ||
          idx === lastFrameIdx ||
          Math.abs(idx - currentFocusIdx) <= DECODE_WINDOW_RADIUS;
        if (inWindow) {
          void decodeFromBlob(idx);
        }
      } catch {
        fetching[idx] = false;
      }
    };

    const ensureDecodeWindow = (centerIdx: number) => {
      const start = Math.max(0, centerIdx - DECODE_WINDOW_RADIUS);
      const end = Math.min(lastFrameIdx, centerIdx + DECODE_WINDOW_RADIUS);
      // Decode center outward so nearest frame arrives first
      for (let offset = 0; offset <= DECODE_WINDOW_RADIUS; offset++) {
        const a = centerIdx + offset;
        const b = centerIdx - offset;
        if (a <= end && blobs[a] && !bitmaps.has(a) && !decoding[a]) {
          void decodeFromBlob(a);
        }
        if (b >= start && b !== a && blobs[b] && !bitmaps.has(b) && !decoding[b]) {
          void decodeFromBlob(b);
        }
      }
      evictIfNeeded();
    };

    // Progressive fetch queue: start & end frames first, then stride-8 -> stride-4 -> stride-2 -> stride-1
    const queue: number[] = [0];
    const seen = new Set<number>([0]);
    if (lastFrameIdx > 0) {
      queue.push(lastFrameIdx);
      seen.add(lastFrameIdx);
    }
    for (const stride of [8, 4, 2, 1]) {
      for (let i = 0; i < activeCount; i += stride) {
        if (!seen.has(i)) {
          seen.add(i);
          queue.push(i);
        }
      }
    }

    let queueCursor = 0;
    const pumpQueue = () => {
      while (queueCursor < queue.length && !disposed) {
        const nextIdx = queue[queueCursor++];
        if (!blobs[nextIdx] && !fetching[nextIdx]) {
          const priorityDecode = nextIdx === 0 || nextIdx === lastFrameIdx;
          void fetchFrame(nextIdx, priorityDecode).finally(() => {
            if (!disposed) pumpQueue();
          });
          return;
        }
      }
    };

    void fetchFrame(0, true).finally(() => {
      if (disposed) return;
      for (let w = 0; w < FETCH_CONCURRENCY; w++) {
        pumpQueue();
      }
    });

    const findNearestDecoded = (target: number): number => {
      const clamped = Math.max(0, Math.min(lastFrameIdx, target));
      if (bitmaps.has(clamped)) return clamped;
      for (let offset = 1; offset < activeCount; offset++) {
        if (clamped - offset >= 0 && bitmaps.has(clamped - offset))
          return clamped - offset;
        if (clamped + offset <= lastFrameIdx && bitmaps.has(clamped + offset))
          return clamped + offset;
      }
      return -1;
    };

    const resize = () => {
      // Measure canvas.clientWidth/clientHeight (excludes Windows scrollbar, matches NightRooftopPie 1:1)
      const dprCap = useMobileAssets ? 1.5 : directMapping ? 2.0 : 1.25;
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

    let springPos = clamp01(targetProgressRef.current);
    let springVel = 0;
    const OMEGA = directMapping ? 11.5 : 24.0;
    let lastDrawnIdx = -1;
    let lastDrawnScaleKey = -1;
    let lastWindowCenter = -1;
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
      const desiredIdx = Math.round(filmP * lastFrameIdx);
      currentFocusIdx = desiredIdx;

      if (Math.abs(desiredIdx - lastWindowCenter) >= 2 || !bitmaps.has(desiredIdx)) {
        lastWindowCenter = desiredIdx;
        ensureDecodeWindow(desiredIdx);
      }

      const resolvedIdx = findNearestDecoded(desiredIdx);
      if (resolvedIdx < 0) return;

      // Notify parent ONLY once the spring has genuinely settled on the exact final frame
      if (onAtFinalRef.current) {
        const atFinalNow =
          reducedMotion ||
          (targetP >= 0.985 &&
            springPos >= 0.992 &&
            resolvedIdx === lastFrameIdx);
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

      if (!dirty && resolvedIdx === lastDrawnIdx && scaleKey === lastDrawnScaleKey) {
        return;
      }

      const src = bitmaps.get(resolvedIdx);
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
      Array.from(bitmaps.keys()).forEach((k) => releaseBitmap(k));
    };
  }, [
    frameCount,
    frameFolder,
    mobileFrameCount,
    mobileFrameFolder,
    reducedMotion,
    directMapping,
    fitCircumference,
    smoothedProgressRef,
    targetProgressRef,
  ]);

  return (
    <canvas
      ref={canvasRef}
      data-miami-film-canvas="true"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full block bg-[#05080F]"
    />
  );
}
