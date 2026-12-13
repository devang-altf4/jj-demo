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
  /** Optional mobile/iOS HD sequence preventing WebKit Jetsam OOM crashes while keeping Retina clarity */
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
 * Retina-sharp, zero-flicker, iOS-safe Canvas2D ImageBitmap film player:
 * - Mobile/iOS: 96-frame 1280x720 HD motion + 1920x1080 hero/rooftop stills, 2x Retina DPR,
 *   lean 14-bitmap GPU LRU window (~60MB peak — well under iOS WebKit's IOSurface purge threshold),
 *   deferred bmp.close() (prevents async WebKit GPU command-buffer black frames),
 *   and render-synchronized canvas resizing (never clears canvas outside rAF drawImage).
 * - Desktop: Full 120-frame 1920x1080 Retina sequence kept resident with throttled background decode.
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

    // Mobile/iOS bounded to 14 GPU bitmaps (~60MB peak — prevents WebKit IOSurface purges & blank flickers);
    // Desktop keeps all 120 1080p frames resident with zero eviction.
    const MAX_GPU_BITMAPS = useMobileAssets ? 14 : activeCount;
    const DECODE_WINDOW_RADIUS = useMobileAssets ? 5 : activeCount;
    const MAX_CONCURRENT_DECODES = useMobileAssets ? 2 : 3;
    const FETCH_CONCURRENCY = useMobileAssets ? 6 : 10;

    let disposed = false;
    const blobs: (Blob | null)[] = new Array(activeCount).fill(null);
    const fetching: boolean[] = new Array(activeCount).fill(false);
    const decoding: boolean[] = new Array(activeCount).fill(false);
    const bitmaps = new Map<number, ImageBitmap | HTMLImageElement>();
    const objectUrls = new Map<number, string>();
    const wantedToDecode = new Set<number>();
    const pendingCloseTimers = new Set<number>();

    let activeDecodes = 0;
    let currentFocusIdx = reducedMotion && directMapping ? lastFrameIdx : 0;
    let lastDrawnIdx = -1;
    let dirty = true;

    const releaseBitmap = (idx: number, immediate = false) => {
      const bmp = bitmaps.get(idx);
      if (bmp) {
        bitmaps.delete(idx);
        if ("close" in bmp && typeof bmp.close === "function") {
          if (immediate) {
            bmp.close();
          } else {
            // Defer ImageBitmap.close() so iOS WebKit's async GPU Process finishes any
            // in-flight drawImage() command referencing this IOSurface (prevents black flicker).
            const timerId = window.setTimeout(() => {
              pendingCloseTimers.delete(timerId);
              bmp.close();
            }, 220);
            pendingCloseTimers.add(timerId);
          }
        }
      }
      const objUrl = objectUrls.get(idx);
      if (objUrl) {
        URL.revokeObjectURL(objUrl);
        objectUrls.delete(idx);
      }
    };

    const evictIfNeeded = () => {
      if (bitmaps.size <= MAX_GPU_BITMAPS) return;
      const candidates = Array.from(bitmaps.keys())
        .filter(
          (i) =>
            i !== 0 &&
            i !== lastFrameIdx &&
            i !== currentFocusIdx &&
            i !== lastDrawnIdx
        )
        .sort(
          (a, b) =>
            Math.abs(b - currentFocusIdx) - Math.abs(a - currentFocusIdx)
        );
      while (bitmaps.size > MAX_GPU_BITMAPS && candidates.length > 0) {
        const victim = candidates.shift();
        if (victim !== undefined) releaseBitmap(victim, false);
      }
    };

    // Priority-driven throttled decode pump: always decodes the frame closest to scroll focus first,
    // capping simultaneous GPU uploads to MAX_CONCURRENT_DECODES so touch scrolling never stutters.
    const pumpDecodes = () => {
      if (disposed) return;
      while (activeDecodes < MAX_CONCURRENT_DECODES && wantedToDecode.size > 0) {
        let bestIdx = -1;
        let bestScore = Infinity;

        for (const idx of wantedToDecode) {
          if (bitmaps.has(idx) || decoding[idx] || !blobs[idx]) {
            wantedToDecode.delete(idx);
            continue;
          }
          // Prioritize exact focus frame, then frame 0 / lastFrame, then nearest neighbors
          const dist = Math.abs(idx - currentFocusIdx);
          const score =
            idx === currentFocusIdx
              ? -2
              : idx === 0 || idx === lastFrameIdx
                ? -1
                : dist;
          if (score < bestScore) {
            bestScore = score;
            bestIdx = idx;
          }
        }

        if (bestIdx < 0) break;
        wantedToDecode.delete(bestIdx);
        const blob = blobs[bestIdx];
        if (!blob) continue;

        decoding[bestIdx] = true;
        activeDecodes++;
        const targetIdx = bestIdx;

        const finishDecode = () => {
          decoding[targetIdx] = false;
          activeDecodes = Math.max(0, activeDecodes - 1);
          if (!disposed) pumpDecodes();
        };

        if (typeof createImageBitmap === "function") {
          createImageBitmap(blob)
            .then((bmp) => {
              if (disposed) {
                bmp.close();
                return;
              }
              bitmaps.set(targetIdx, bmp);
              evictIfNeeded();
              dirty = true;
            })
            .catch(() => {})
            .finally(finishDecode);
        } else {
          const url = URL.createObjectURL(blob);
          const img = new Image();
          img.src = url;
          img
            .decode()
            .then(() => {
              if (disposed) {
                URL.revokeObjectURL(url);
                return;
              }
              bitmaps.set(targetIdx, img);
              objectUrls.set(targetIdx, url);
              evictIfNeeded();
              dirty = true;
            })
            .catch(() => {
              URL.revokeObjectURL(url);
            })
            .finally(finishDecode);
        }
      }
    };

    const queueDecode = (idx: number) => {
      if (
        disposed ||
        idx < 0 ||
        idx > lastFrameIdx ||
        bitmaps.has(idx) ||
        decoding[idx] ||
        !blobs[idx]
      ) {
        return;
      }
      wantedToDecode.add(idx);
      pumpDecodes();
    };

    const ensureDecodeWindow = (centerIdx: number) => {
      const start = Math.max(0, centerIdx - DECODE_WINDOW_RADIUS);
      const end = Math.min(lastFrameIdx, centerIdx + DECODE_WINDOW_RADIUS);
      // Drop stale far-away queued decode requests on mobile when scrolling fast
      if (useMobileAssets) {
        for (const idx of Array.from(wantedToDecode)) {
          if (idx !== 0 && idx !== lastFrameIdx && (idx < start || idx > end)) {
            wantedToDecode.delete(idx);
          }
        }
      }
      for (let offset = 0; offset <= DECODE_WINDOW_RADIUS; offset++) {
        const a = centerIdx + offset;
        const b = centerIdx - offset;
        if (a <= end && blobs[a] && !bitmaps.has(a) && !decoding[a]) {
          wantedToDecode.add(a);
        }
        if (b >= start && b !== a && blobs[b] && !bitmaps.has(b) && !decoding[b]) {
          wantedToDecode.add(b);
        }
      }
      evictIfNeeded();
      pumpDecodes();
    };

    const fetchFrame = async (idx: number, priorityDecode: boolean) => {
      if (disposed || idx < 0 || idx >= activeCount) return;
      if (blobs[idx]) {
        if (priorityDecode) queueDecode(idx);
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
          priorityDecode ||
          idx === 0 ||
          idx === lastFrameIdx ||
          Math.abs(idx - currentFocusIdx) <= DECODE_WINDOW_RADIUS;
        if (inWindow) {
          queueDecode(idx);
        }
      } catch {
        fetching[idx] = false;
      }
    };

    // Progressive fetch queue: hero start (0) & final rooftop (last) first, then initial swipe frames 1..15,
    // then dense stride fill across the entire sequence during the 3.4s handshake preloader!
    const queue: number[] = [0];
    const seen = new Set<number>([0]);
    if (lastFrameIdx > 0) {
      queue.push(lastFrameIdx);
      seen.add(lastFrameIdx);
    }
    const initialBurst = Math.min(lastFrameIdx, useMobileAssets ? 6 : 15);
    for (let i = 1; i <= initialBurst; i++) {
      if (!seen.has(i)) {
        seen.add(i);
        queue.push(i);
      }
    }
    for (const stride of [4, 2, 1]) {
      for (let i = 0; i < activeCount; i += stride) {
        if (!seen.has(i)) {
          seen.add(i);
          queue.push(i);
        }
      }
    }

    let queueCursor = 0;
    const pumpFetchQueue = () => {
      while (queueCursor < queue.length && !disposed) {
        const nextIdx = queue[queueCursor++];
        if (!blobs[nextIdx] && !fetching[nextIdx]) {
          const priority =
            nextIdx === 0 || nextIdx === lastFrameIdx || nextIdx <= initialBurst;
          void fetchFrame(nextIdx, priority).finally(() => {
            if (!disposed) pumpFetchQueue();
          });
          return;
        }
      }
    };

    void fetchFrame(0, true).finally(() => {
      if (disposed) return;
      for (let w = 0; w < FETCH_CONCURRENCY; w++) {
        pumpFetchQueue();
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

    // Record target canvas pixel dimensions WITHOUT mutating canvas.width/height here!
    // Mutating canvas.width/height inside ResizeObserver/resize (e.g. when iOS Safari's URL bar
    // collapses mid-scroll) synchronously wipes the canvas buffer to blank before rAF draws -> flicker!
    // Instead, apply pendingW/pendingH inside render() immediately before ctx.drawImage().
    let pendingW = 0;
    let pendingH = 0;

    const measureCanvasSize = () => {
      const dprCap = directMapping ? 2.0 : 1.25;
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      const cssW = canvas.clientWidth || document.documentElement.clientWidth;
      const cssH = canvas.clientHeight || document.documentElement.clientHeight;
      const w = Math.max(1, Math.round(cssW * dpr));
      const h = Math.max(1, Math.round(cssH * dpr));
      if (pendingW !== w || pendingH !== h) {
        pendingW = w;
        pendingH = h;
        dirty = true;
      }
    };
    measureCanvasSize();
    const ro = new ResizeObserver(measureCanvasSize);
    ro.observe(canvas);
    window.addEventListener("resize", measureCanvasSize);

    let springPos = clamp01(targetProgressRef.current);
    let springVel = 0;
    const OMEGA = directMapping ? 13.5 : 24.0;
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

      const vw = pendingW || canvas.width || 1;
      const vh = pendingH || canvas.height || 1;
      const stage = fitCircumference
        ? computeNightStageRect(vw, vh, springPos)
        : null;
      const scaleKey = stage ? Math.round(stage.dh) : 0;
      const needsResize = canvas.width !== vw || canvas.height !== vh;

      if (
        !dirty &&
        !needsResize &&
        resolvedIdx === lastDrawnIdx &&
        scaleKey === lastDrawnScaleKey
      ) {
        return;
      }

      const src = bitmaps.get(resolvedIdx);
      if (!src) return;

      // Apply pending backing-store resize atomically right before drawImage in the same tick
      // so WebKit can NEVER composite an empty cleared canvas frame during iOS Safari bar animation.
      if (needsResize) {
        canvas.width = vw;
        canvas.height = vh;
      }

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
          ctx.fillStyle = "#F4F7FA";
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

      if (stage && stage.isPortraitFit && dy > 0) {
        const feather = Math.max(24, dh * 0.14);
        const topGrad = ctx.createLinearGradient(0, dy, 0, dy + feather);
        topGrad.addColorStop(0, "#F4F7FA");
        topGrad.addColorStop(1, "rgba(244, 247, 250, 0)");
        ctx.fillStyle = topGrad;
        ctx.fillRect(0, dy - 2, vw, feather + 2);

        const botY = dy + dh;
        const botGrad = ctx.createLinearGradient(0, botY - feather, 0, botY);
        botGrad.addColorStop(0, "rgba(244, 247, 250, 0)");
        botGrad.addColorStop(1, "#F4F7FA");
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
      window.removeEventListener("resize", measureCanvasSize);
      pendingCloseTimers.forEach((id) => window.clearTimeout(id));
      pendingCloseTimers.clear();
      Array.from(bitmaps.keys()).forEach((k) => releaseBitmap(k, true));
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
      className="pointer-events-none absolute inset-0 h-full w-full block bg-[#F4F7FA] [transform:translate3d(0,0,0)]"
    />
  );
}
