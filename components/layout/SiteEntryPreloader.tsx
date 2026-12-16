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
import { NIGHT_MEDIA } from "@/content/institutional";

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
  const [videoVisible, setVideoVisible] = useState(false);
  const [useWebpFallback, setUseWebpFallback] = useState(false);
  const [webpVisible, setWebpVisible] = useState(false);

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
  const finishedRef = useRef(false);

  const finishPreloader = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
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

  // Safe iPhone / iOS Safari autoplay boot with automatic Animated WebP fallback
  // (handles iOS Low Power Mode, WhatsApp/Instagram in-app WebView, and Data Saver cleanly).
  useEffect(() => {
    if (version !== "concept4" || useWebpFallback) return;
    const video = handshakeVideoRef.current;
    if (!video) return;

    let cancelled = false;
    let started = false;

    const markPlaying = () => {
      if (cancelled || started) return;
      started = true;
      setVideoVisible(true);
    };

    const triggerFallback = () => {
      if (cancelled || started) return;
      setUseWebpFallback(true);
    };

    // Enforce iOS WebKit inline + muted attributes directly on the DOM node before calling play()
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "true");

    video.addEventListener("playing", markPlaying, { once: true });
    video.addEventListener("error", triggerFallback, { once: true });

    // Only seek if metadata is already loaded; calling currentTime=0 when readyState===0 throws on iOS Safari!
    try {
      if (video.readyState >= 1 && video.currentTime > 0.1) {
        video.currentTime = 0;
      }
    } catch {
      // Ignore iOS seek errors
    }

    const playPromise = video.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          if (!cancelled && !video.paused && video.readyState >= 2) {
            markPlaying();
          }
        })
        .catch(() => {
          // iPhone Low Power Mode or strict in-app browser blocked <video> autoplay -> switch seamlessly to Animated WebP
          triggerFallback();
        });
    }

    // If video has not started painting real frames within 850ms, fall back to Animated WebP so mobile never stalls
    const stallTimer = window.setTimeout(() => {
      if (!cancelled && !started) {
        triggerFallback();
      }
    }, 850);

    return () => {
      cancelled = true;
      window.clearTimeout(stallTimer);
      video.removeEventListener("playing", markPlaying);
      video.removeEventListener("error", triggerFallback);
    };
  }, [version, useWebpFallback]);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    // Unconditional failsafe watchdog: guarantees the preloader can NEVER lock the site on any mobile browser
    const hardDeadline = window.setTimeout(
      finishPreloader,
      version === "concept4" ? 4600 : 2600
    );

    const ctx = gsap.context(() => {
      if (version === "concept4") {
        const pctProxy = { val: 0 };

        gsap.set([headerRef.current, footerRef.current], { autoAlpha: 0, y: 10 });
        gsap.set(videoWrapRef.current, { scale: 1.03, autoAlpha: 1 });
        gsap.set(progressBarRef.current, { scaleX: 0, transformOrigin: "left center" });

        const tl = gsap.timeline({
          onComplete: finishPreloader,
        });
        tlRef.current = tl;

        tl.to(
          videoWrapRef.current,
          { scale: 1.0, duration: 0.75, ease: "expo.out" },
          0
        )
          .to(
            [headerRef.current, footerRef.current],
            { autoAlpha: 1, y: 0, duration: 0.5, ease: "expo.out", stagger: 0.08 },
            0.08
          )
          .to(
            progressBarRef.current,
            { scaleX: 1, duration: 3.15, ease: "power1.inOut" },
            0.08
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
            0.08
          )
          // Right as the hands release & glide out of frame (~3.35s), dissolve cleanly into sunlit Miami
          .to(
            [headerRef.current, footerRef.current],
            { autoAlpha: 0, y: -10, duration: 0.4, ease: "power2.in" },
            3.3
          )
          .to(
            videoWrapRef.current,
            { scale: 1.06, autoAlpha: 0, duration: 0.65, ease: "power3.inOut" },
            3.38
          )
          .to(
            backdropRef.current,
            { autoAlpha: 0, duration: 0.6, ease: "power2.inOut" },
            3.48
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
      window.clearTimeout(hardDeadline);
      ctx.revert();
      tlRef.current = null;
    };
  }, [version, finishPreloader]);

  if (dismissed) return null;

  return (
    <div
      ref={rootRef}
      data-preloader={version}
      data-preloader-mode={useWebpFallback ? "webp-fallback" : "mp4"}
      role="status"
      aria-live="polite"
      aria-label="Loading J&J Equity Group experience"
      className="fixed inset-0 z-[95] overflow-hidden select-none"
    >
      {version === "concept4" ? (
        <div
          ref={backdropRef}
          className="absolute inset-0 text-[#0B1628] flex flex-col items-center justify-between px-6 py-8 sm:py-10 overflow-hidden"
          style={{
            background:
              "linear-gradient(180deg, #E4E4E5 0%, #ECECEB 50%, #DCDCDC 100%)",
          }}
        >
          {/* FULLSCREEN Seamless Light-Mode Executive Handshake (NO static poster flash; automatic iOS Low-Power-Mode Animated WebP fallback) */}
          <div
            ref={videoWrapRef}
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
          >
            {!useWebpFallback ? (
              <video
                ref={handshakeVideoRef}
                src={NIGHT_MEDIA.handshakeLoop}
                autoPlay
                muted
                playsInline
                preload="auto"
                className={`max-sm:w-[118%] max-sm:max-w-none max-sm:h-auto max-sm:aspect-video sm:h-full sm:w-full sm:object-cover object-center sm:scale-[1.03] max-sm:[mask-image:linear-gradient(180deg,transparent_0%,black_24%,black_76%,transparent_100%)] max-sm:[-webkit-mask-image:linear-gradient(180deg,transparent_0%,black_24%,black_76%,transparent_100%)] transition-opacity duration-300 ${
                  videoVisible ? "opacity-100" : "opacity-0"
                }`}
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={NIGHT_MEDIA.handshakeAnimWebp}
                alt=""
                aria-hidden="true"
                decoding="async"
                onLoad={() => setWebpVisible(true)}
                className={`max-sm:w-[118%] max-sm:max-w-none max-sm:h-auto max-sm:aspect-video sm:h-full sm:w-full sm:object-cover object-center sm:scale-[1.03] max-sm:[mask-image:linear-gradient(180deg,transparent_0%,black_24%,black_76%,transparent_100%)] max-sm:[-webkit-mask-image:linear-gradient(180deg,transparent_0%,black_24%,black_76%,transparent_100%)] transition-opacity duration-300 ${
                  webpVisible ? "opacity-100" : "opacity-0"
                }`}
              />
            )}
          </div>

          {/* Top Crisp Dark Logo on Seamless Studio White Background */}
          <div
            ref={headerRef}
            className="relative z-10 flex flex-col items-center text-center pt-1"
          >
            <BrandLogo priority inverted className="h-9 sm:h-11 w-auto" />
          </div>

          {/* Bottom Minimal Crisp Dark Progress Hairline */}
          <div
            ref={footerRef}
            className="relative z-10 flex flex-col items-center gap-2.5 w-52 sm:w-64 pb-12 sm:pb-0"
          >
            <div className="h-[1.5px] w-full bg-[#0B1628]/15 overflow-hidden">
              <div
                ref={progressBarRef}
                className="h-full w-full bg-[#0B1628]"
              />
            </div>
            <span
              ref={pctRef}
              className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#0B1628] tabular-nums"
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
