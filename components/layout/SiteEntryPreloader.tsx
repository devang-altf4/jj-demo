"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { KASEYA_MEDIA } from "@/content/figures";

type SiteVersion = "concept4" | "concept2";

const SITE_VERSION: SiteVersion =
  process.env.NEXT_PUBLIC_SITE_VERSION === "concept2" ? "concept2" : "concept4";

function noopSubscribe(): () => void {
  return () => {};
}

function useIsHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}

let hasPlayedSincePageLoad = false;

function PreloaderStage({ version }: { version: SiteVersion }) {
  const [dismissed, setDismissed] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const videoWrapRef = useRef<HTMLDivElement | null>(null);
  const handshakeVideoRef = useRef<HTMLVideoElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const footerRef = useRef<HTMLDivElement | null>(null);
  const pctRef = useRef<HTMLSpanElement | null>(null);

  const c2ChamberRef = useRef<HTMLDivElement | null>(null);
  const c2LogoRef = useRef<HTMLDivElement | null>(null);
  const c2PctRef = useRef<HTMLSpanElement | null>(null);

  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const finishPreloader = useCallback(() => {
    const vid = handshakeVideoRef.current;
    if (vid) {
      try {
        vid.pause();
        vid.removeAttribute("src");
        vid.load();
      } catch {
        // Ignore media release errors
      }
    }
    setDismissed(true);
    if (version === "concept4") {
      hasPlayedSincePageLoad = true;
      window.dispatchEvent(new CustomEvent("jj:preloader-done"));
    }
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }, [version]);

  const handleSkip = () => {
    tlRef.current?.kill();
    finishPreloader();
  };

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      if (version === "concept4") {
        // Preloader A: Fullscreen 1080p Omni 1.2 Flash Executive Handshake Reveal (zero circle crop)
        const video = handshakeVideoRef.current;
        if (video) {
          video.currentTime = 0;
          video.playbackRate = 2.05;
          void video.play().catch(() => {});
        }

        const pctProxy = { val: 0 };

        gsap.set([headerRef.current, footerRef.current], { autoAlpha: 0, y: 10 });
        gsap.set(videoWrapRef.current, { scale: 1.04, autoAlpha: 0 });
        gsap.set(progressBarRef.current, { scaleX: 0, transformOrigin: "left center" });

        const tl = gsap.timeline({
          onComplete: finishPreloader,
        });
        tlRef.current = tl;

        tl.to(
          videoWrapRef.current,
          { scale: 1.0, autoAlpha: 1, duration: 0.75, ease: "expo.out" },
          0
        )
          .to(
            [headerRef.current, footerRef.current],
            { autoAlpha: 1, y: 0, duration: 0.55, ease: "expo.out", stagger: 0.08 },
            0.12
          )
          .to(
            progressBarRef.current,
            { scaleX: 1, duration: 3.15, ease: "power1.inOut" },
            0.12
          )
          .to(
            pctProxy,
            {
              val: 100,
              duration: 3.15,
              ease: "power1.inOut",
              onUpdate: () => {
                if (pctRef.current) {
                  pctRef.current.textContent = `${String(Math.round(pctProxy.val)).padStart(2, "0")}%`;
                }
              },
            },
            0.12
          )
          // Right as the hands release & glide out of frame, lift/dissolve cleanly into sunlit Kaseya Center
          .to(
            [headerRef.current, footerRef.current],
            { autoAlpha: 0, y: -10, duration: 0.42, ease: "power2.in" },
            3.35
          )
          .to(
            videoWrapRef.current,
            { scale: 1.08, autoAlpha: 0, duration: 0.72, ease: "power3.inOut" },
            3.42
          )
          .to(
            backdropRef.current,
            { autoAlpha: 0, duration: 0.65, ease: "power2.inOut" },
            3.52
          );
      } else {
        // Preloader B: AtlasMotion Matte Carbon Blueprint Boot Curtain
        const pctProxy = { val: 0 };
        gsap.set(c2LogoRef.current, { autoAlpha: 0, y: 12 });

        const tl = gsap.timeline({
          onComplete: finishPreloader,
        });
        tlRef.current = tl;

        tl.to(
          c2LogoRef.current,
          { autoAlpha: 1, y: 0, duration: 0.48, ease: "expo.out" },
          0.08
        )
          .to(
            pctProxy,
            {
              val: 100,
              duration: 0.9,
              ease: "power2.inOut",
              onUpdate: () => {
                if (c2PctRef.current) {
                  c2PctRef.current.textContent = `${String(Math.round(pctProxy.val)).padStart(2, "0")}%`;
                }
              },
            },
            0.05
          )
          .to(
            c2ChamberRef.current,
            { yPercent: -100, duration: 0.72, ease: "power4.inOut" },
            0.98
          );
      }
    }, el);

    return () => {
      ctx.revert();
      tlRef.current = null;
    };
  }, [version, finishPreloader]);

  if (dismissed) return null;

  return (
    <div
      ref={rootRef}
      data-preloader={version}
      role="status"
      aria-live="polite"
      aria-label="Loading J&J Equity Group experience"
      className="fixed inset-0 z-[70] overflow-hidden select-none"
    >
      {version === "concept4" ? (
        <div
          ref={backdropRef}
          className="absolute inset-0 bg-[#05080F] text-white flex flex-col items-center justify-between px-6 py-8 sm:py-10 overflow-hidden"
        >
          {/* FULLSCREEN 1080p Executive Handshake Video */}
          <div
            ref={videoWrapRef}
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <video
              ref={handshakeVideoRef}
              src={KASEYA_MEDIA.handshakeLoop}
              poster={KASEYA_MEDIA.handshakePoster}
              autoPlay
              muted
              playsInline
              preload="auto"
              onLoadedMetadata={(e) => {
                e.currentTarget.playbackRate = 2.05;
              }}
              className="h-full w-full object-cover object-center scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#05080F]/70 via-transparent to-[#05080F]/80"
            />
          </div>

          {/* Top Crisp White Logo (No unwanted location/buzzword subtitles) */}
          <div
            ref={headerRef}
            className="relative z-10 flex flex-col items-center text-center pt-1"
          >
            <BrandLogo
              priority
              className="h-9 sm:h-11 w-auto drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]"
            />
          </div>

          {/* Bottom Minimal Crisp White Progress Hairline */}
          <div
            ref={footerRef}
            className="relative z-10 flex flex-col items-center gap-2.5 w-52 sm:w-64 pb-12 sm:pb-0"
          >
            <div className="h-[1.5px] w-full bg-white/20 overflow-hidden">
              <div
                ref={progressBarRef}
                className="h-full w-full bg-white"
              />
            </div>
            <span
              ref={pctRef}
              className="text-[11px] font-medium uppercase tracking-[0.26em] text-white/90 tabular-nums [text-shadow:0_2px_12px_rgba(0,0,0,0.9)]"
            >
              00%
            </span>
          </div>
        </div>
      ) : (
        <div
          ref={c2ChamberRef}
          className="absolute inset-0 bg-[#111211] text-[#F4F1E6] flex flex-col justify-between p-6 sm:p-12"
        >
          {/* Minimalist CAD perimeter hairlines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-6 border border-[#F4F1E6]/10"
          />

          <div className="relative flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#F4F1E6]/65 tabular-nums">
            <span>Downtown Miami · Principal Desk</span>
            <span>3D CAD Architecture</span>
          </div>

          <div
            ref={c2LogoRef}
            className="relative flex flex-col items-center justify-center gap-5 text-center"
          >
            <BrandLogo priority className="h-10 sm:h-12 w-auto" />
            <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-[#C5A059] tabular-nums">
              <span>Initializing Capital Scene</span>
              <span ref={c2PctRef} className="text-[#F4F1E6] font-semibold">
                00%
              </span>
            </div>
          </div>

          <div className="relative flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#F4F1E6]/50">
            <span>Real Estate · Structured Settlements</span>
            <span>Kaseya Center Corridor</span>
          </div>
        </div>
      )}

      {version !== "concept4" && (
        <button
          type="button"
          onClick={handleSkip}
          className="focus-ring fixed bottom-6 right-6 z-30 border border-[#C5A059]/45 bg-[#05080F]/75 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F4F1E6]/85 hover:border-[#DFBE78] hover:text-[#DFBE78] transition-colors cursor-pointer"
        >
          Skip →
        </button>
      )}
    </div>
  );
}

export function SiteEntryPreloader() {
  const isHydrated = useIsHydrated();
  const reducedMotion = useReducedMotion();
  const pathname = usePathname();
  const [replayNonce, setReplayNonce] = useState(0);
  const [forceShow, setForceShow] = useState(false);

  useEffect(() => {
    if (SITE_VERSION !== "concept4") return;
    const onReplay = () => {
      setForceShow(true);
      setReplayNonce((n) => n + 1);
    };
    window.addEventListener("jj:replay-handshake", onReplay);
    return () => window.removeEventListener("jj:replay-handshake", onReplay);
  }, []);

  if (!isHydrated || reducedMotion) return null;

  if (SITE_VERSION === "concept4") {
    if (pathname !== "/") return null;
    if (!forceShow && hasPlayedSincePageLoad) {
      return null;
    }
  }

  return (
    <PreloaderStage
      key={`${SITE_VERSION}-${replayNonce}`}
      version={SITE_VERSION}
    />
  );
}
