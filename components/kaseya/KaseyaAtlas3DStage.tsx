"use client";

import { useEffect, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { BrandLogo } from "@/components/ui/BrandLogo";
import {
  KASEYA_PIE_SLICES,
  type KaseyaPieSlice,
  type KaseyaSliceId,
} from "@/content/figures";

export interface KaseyaAtlas3DStageProps {
  /** Critically-damped smoothed scroll progress (0..1) shared with MiamiFilmCanvas */
  progressRef: MutableRefObject<number>;
  reducedMotion?: boolean;
  showHeroLabels: boolean;
  onHoverSlice: (slice: KaseyaPieSlice | null) => void;
  onSelectSlice: (slice: KaseyaPieSlice, idx: number) => void;
}

const SLICE_COUNT = KASEYA_PIE_SLICES.length;
const FULL_CIRCLE = Math.PI * 2;
const SLICE_STEP = FULL_CIRCLE / SLICE_COUNT;
const SLICE_GAP = 0.055;
const INNER_RADIUS = 0.96;
const OUTER_RADIUS = 2.48;
const WEDGE_DEPTH = 0.24;
const BASE_ROTATION_OFFSET = -Math.PI / 2 - SLICE_STEP / 2;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(x: number, edge0: number, edge1: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Calibrated directly to the clean 1280×720 delogo frame_001.webp (no extra zoom overscan):
 * Kaseya Center's crisp silver-white circular roof sits dead-center at (50%, 49%),
 * cleanly clearing both the top logo and bottom Contact Us button on desktop and mobile!
 */
function computeNadirRoofScreen(vw: number, vh: number) {
  const videoAspect = 16 / 9;
  const viewAspect = vw / Math.max(1, vh);

  let renderedW: number;
  let renderedH: number;
  let offsetX: number;
  let offsetY: number;

  if (viewAspect > videoAspect) {
    renderedW = vw;
    renderedH = vw / videoAspect;
    offsetX = 0;
    offsetY = (vh - renderedH) / 2;
  } else {
    renderedH = vh;
    renderedW = vh * videoAspect;
    offsetX = (vw - renderedW) / 2;
    offsetY = 0;
  }

  const isMobile = vw < 640;
  const pxX = isMobile ? vw * 0.5 : offsetX + renderedW * 0.498;
  const pxY = isMobile ? vh * 0.49 : offsetY + renderedH * 0.49;
  const roofDiameterPx = isMobile
    ? Math.min(vw * 0.86, vh * 0.46, 330)
    : Math.min(renderedH * 0.65, vh * 0.62);

  return { pxX, pxY, roofDiameterPx };
}

function shortestAngleDelta(from: number, to: number): number {
  let d = ((to - from + Math.PI) % FULL_CIRCLE) - Math.PI;
  if (d < -Math.PI) d += FULL_CIRCLE;
  return d;
}

/**
 * Hero-only interactive 3D Kaseya Center rooftop pie-chart.
 * Smoothly fades out as the camera leaves Kaseya's roof (p = 0.03 -> 0.12)
 * and PAUSES WebGL rendering completely while p >= 0.14 so scrolling through
 * the sunlit Miami flight is 100% unobstructed and butter-smooth!
 */
export function KaseyaAtlas3DStage({
  progressRef,
  reducedMotion = false,
  showHeroLabels,
  onHoverSlice,
  onSelectSlice,
}: KaseyaAtlas3DStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fallbackRef = useRef<HTMLDivElement | null>(null);
  const centerMonogramRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const hoveredIdxRef = useRef<number>(-1);
  const labelHoveredIdxRef = useRef<number>(-1);
  const [hoveredIdx, setHoveredIdx] = useState<number>(-1);

  const propsRef = useRef({
    reducedMotion,
    onHoverSlice,
    onSelectSlice,
  });

  useEffect(() => {
    propsRef.current = {
      reducedMotion,
      onHoverSlice,
      onSelectSlice,
    };
  }, [reducedMotion, onHoverSlice, onSelectSlice]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      fallbackRef.current?.classList.remove("hidden");
      return;
    }

    const getDims = () => ({
      width: Math.max(1, container.clientWidth),
      height: Math.max(1, container.clientHeight),
    });

    const dims0 = getDims();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(dims0.width, dims0.height, false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      dims0.width / dims0.height,
      0.1,
      80
    );
    camera.position.set(0, 0, 12);

    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.4);
    keyLight.position.set(5, 8, 7);
    const rimLight = new THREE.DirectionalLight(0x9fc4f0, 1.3);
    rimLight.position.set(-6, -3, -4);
    scene.add(keyLight, rimLight);

    const assemblyGroup = new THREE.Group();
    scene.add(assemblyGroup);

    const spinGroup = new THREE.Group();
    assemblyGroup.add(spinGroup);

    const disposables: { dispose: () => void }[] = [];

    // 1. Animated champagne-gold laser perimeter trace (0° -> 360° around Kaseya's roof)
    const TRACE_SEGMENTS = 160;
    const tracePts: THREE.Vector3[] = [];
    for (let i = 0; i <= TRACE_SEGMENTS; i++) {
      const a = -Math.PI / 2 + (i / TRACE_SEGMENTS) * FULL_CIRCLE;
      tracePts.push(
        new THREE.Vector3(
          Math.cos(a) * (OUTER_RADIUS + 0.07),
          0.14,
          -Math.sin(a) * (OUTER_RADIUS + 0.07)
        )
      );
    }
    const traceGeo = new THREE.BufferGeometry().setFromPoints(tracePts);
    traceGeo.setDrawRange(0, 0);
    const traceMat = new THREE.LineBasicMaterial({
      color: 0xc59a45,
      transparent: true,
      opacity: 0.96,
    });
    spinGroup.add(new THREE.Line(traceGeo, traceMat));
    disposables.push(traceGeo, traceMat);

    // 2. Outer watchmaker compass ticks (120 precision ticks)
    const tickGroup = new THREE.Group();
    const tickPositions: number[] = [];
    const TICK_COUNT = 120;
    for (let i = 0; i < TICK_COUNT; i++) {
      const a = (i / TICK_COUNT) * FULL_CIRCLE;
      const major = i % 24 === 0;
      const mid = i % 6 === 0;
      const r1 = OUTER_RADIUS + 0.14;
      const r2 = OUTER_RADIUS + (major ? 0.34 : mid ? 0.25 : 0.19);
      tickPositions.push(
        Math.cos(a) * r1,
        0.08,
        Math.sin(a) * r1,
        Math.cos(a) * r2,
        0.08,
        Math.sin(a) * r2
      );
    }
    const tickGeo = new THREE.BufferGeometry();
    tickGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(tickPositions, 3)
    );
    const tickMat = new THREE.LineBasicMaterial({
      color: 0xc59a45,
      transparent: true,
      opacity: 0.75,
    });
    tickGroup.add(new THREE.LineSegments(tickGeo, tickMat));
    spinGroup.add(tickGroup);
    disposables.push(tickGeo, tickMat);

    // 3. Counter-rotating inner chronometer dashed bezel
    const dashGroup = new THREE.Group();
    const dashPositions: number[] = [];
    const DASH_COUNT = 45;
    for (let i = 0; i < DASH_COUNT; i++) {
      const a1 = (i / DASH_COUNT) * FULL_CIRCLE;
      const a2 = a1 + (FULL_CIRCLE / DASH_COUNT) * 0.45;
      const r = INNER_RADIUS - 0.11;
      dashPositions.push(
        Math.cos(a1) * r,
        0.12,
        Math.sin(a1) * r,
        Math.cos(a2) * r,
        0.12,
        Math.sin(a2) * r
      );
    }
    const dashGeo = new THREE.BufferGeometry();
    dashGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(dashPositions, 3)
    );
    const dashMat = new THREE.LineBasicMaterial({
      color: 0x0b192c,
      transparent: true,
      opacity: 0.55,
    });
    dashGroup.add(new THREE.LineSegments(dashGeo, dashMat));
    spinGroup.add(dashGroup);
    disposables.push(dashGeo, dashMat);

    // 4. Spring-whipping golden orbital target bracket around hovered slice
    const targetArcGroup = new THREE.Group();
    const arcSpan = SLICE_STEP - SLICE_GAP * 0.6;
    const targetOuterGeo = new THREE.RingGeometry(
      OUTER_RADIUS + 0.17,
      OUTER_RADIUS + 0.25,
      48,
      1,
      -arcSpan / 2,
      arcSpan
    );
    targetOuterGeo.rotateX(-Math.PI / 2);
    const targetOuterMat = new THREE.MeshBasicMaterial({
      color: 0xc59a45,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const targetOuterMesh = new THREE.Mesh(targetOuterGeo, targetOuterMat);
    targetOuterMesh.position.y = 0.24;
    targetArcGroup.add(targetOuterMesh);
    spinGroup.add(targetArcGroup);
    disposables.push(targetOuterGeo, targetOuterMat);

    // 5. 5 Crystal-clear architectural 3D rooftop wedges
    interface CadWedge {
      group: THREE.Group;
      occluder: THREE.Mesh;
      occMat: THREE.MeshPhysicalMaterial;
      edgeMat: THREE.LineBasicMaterial;
      rimMat: THREE.MeshBasicMaterial;
      midAngle: number;
      currentLift: number;
      currentPush: number;
    }

    const restCrystalColor = new THREE.Color(0xf6f8fc);
    const hoverNavyColor = new THREE.Color(0x0b192c);
    const navyEdge = new THREE.Color(0x0b192c);
    const goldEdge = new THREE.Color(0xc59a45);
    const brightGoldEdge = new THREE.Color(0xffe7a8);

    const wedges: CadWedge[] = [];
    const pickableMeshes: THREE.Mesh[] = [];

    for (let i = 0; i < SLICE_COUNT; i++) {
      const startAngle = BASE_ROTATION_OFFSET + i * SLICE_STEP + SLICE_GAP / 2;
      const endAngle =
        BASE_ROTATION_OFFSET + (i + 1) * SLICE_STEP - SLICE_GAP / 2;
      const midAngle = (startAngle + endAngle) / 2;

      const shape = new THREE.Shape();
      shape.absarc(0, 0, OUTER_RADIUS, startAngle, endAngle, false);
      shape.lineTo(
        Math.cos(endAngle) * INNER_RADIUS,
        Math.sin(endAngle) * INNER_RADIUS
      );
      shape.absarc(0, 0, INNER_RADIUS, endAngle, startAngle, true);
      shape.closePath();

      const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
        depth: WEDGE_DEPTH,
        bevelEnabled: true,
        bevelThickness: 0.032,
        bevelSize: 0.025,
        bevelSegments: 2,
        curveSegments: 32,
      });
      extrudeGeo.rotateX(-Math.PI / 2);

      const occMat = new THREE.MeshPhysicalMaterial({
        color: restCrystalColor.clone(),
        metalness: 0.2,
        roughness: 0.2,
        clearcoat: 0.9,
        transparent: true,
        opacity: 0.12,
      });
      const occluder = new THREE.Mesh(extrudeGeo, occMat);
      occluder.userData = { sliceIndex: i };

      const edgesGeo = new THREE.EdgesGeometry(extrudeGeo, 18);
      const edgeMat = new THREE.LineBasicMaterial({
        color: i % 2 === 0 ? goldEdge.clone() : navyEdge.clone(),
        transparent: true,
        opacity: 0.85,
      });
      const edges = new THREE.LineSegments(edgesGeo, edgeMat);

      const rimArcGeo = new THREE.RingGeometry(
        OUTER_RADIUS - 0.065,
        OUTER_RADIUS - 0.015,
        32,
        1,
        startAngle + 0.03,
        endAngle - startAngle - 0.06
      );
      rimArcGeo.rotateX(-Math.PI / 2);
      const rimMat = new THREE.MeshBasicMaterial({
        color: 0xc59a45,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      });
      const rimMesh = new THREE.Mesh(rimArcGeo, rimMat);
      rimMesh.position.y = WEDGE_DEPTH + 0.04;

      const group = new THREE.Group();
      group.add(occluder, edges, rimMesh);
      spinGroup.add(group);

      disposables.push(extrudeGeo, occMat, edgesGeo, edgeMat, rimArcGeo, rimMat);
      pickableMeshes.push(occluder);

      wedges.push({
        group,
        occluder,
        occMat,
        edgeMat,
        rimMat,
        midAngle,
        currentLift: 0,
        currentPush: 0,
      });
    }

    // Pointer interaction (Hero only)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-99, -99);
    let pointerInside = false;
    let pointerParallaxX = 0;
    let pointerParallaxY = 0;
    let targetBracketAngle = wedges[0]?.midAngle ?? 0;
    let targetBracketOpacity = 0;
    let introTraceProgress = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (progressRef.current >= 0.13) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerNdc.set(nx, ny);
      pointerInside = true;
      pointerParallaxX = nx;
      pointerParallaxY = ny;
    };

    const handleClick = (e: MouseEvent) => {
      if (progressRef.current >= 0.13) return;
      if ((e.target as HTMLElement | null)?.closest("[data-pie-slice]")) return;
      if (hoveredIdxRef.current >= 0) {
        const idx = hoveredIdxRef.current;
        propsRef.current.onSelectSlice(KASEYA_PIE_SLICES[idx], idx);
      }
    };

    const handlePointerLeave = () => {
      pointerInside = false;
      pointerNdc.set(-99, -99);
      pointerParallaxX = 0;
      pointerParallaxY = 0;
      labelHoveredIdxRef.current = -1;
      if (hoveredIdxRef.current !== -1) {
        hoveredIdxRef.current = -1;
        setHoveredIdx(-1);
        propsRef.current.onHoverSlice(null);
      }
      canvas.style.cursor = "default";
    };

    const updateSize = () => {
      const d = getDims();
      renderer.setSize(d.width, d.height, false);
      camera.aspect = d.width / d.height;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    container.addEventListener("pointermove", handlePointerMove);
    container.addEventListener("click", handleClick);
    container.addEventListener("pointerleave", handlePointerLeave);

    const projVec = new THREE.Vector3();
    let rafId = 0;
    let wasHidden = false;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const p = propsRef.current.reducedMotion ? 0 : progressRef.current;

      // COMPLETELY HIDE & PAUSE Three.js once scrolled past the hero (p >= 0.135)!
      const fadeOut = smoothstep(p, 0.025, 0.125);
      const visibility = 1 - fadeOut;

      if (visibility <= 0.005) {
        if (!wasHidden) {
          container.style.opacity = "0";
          container.style.pointerEvents = "none";
          wasHidden = true;
        }
        return;
      }

      if (wasHidden) {
        container.style.pointerEvents = "auto";
        wasHidden = false;
      }
      container.style.opacity = visibility.toFixed(3);

      introTraceProgress = Math.min(1, introTraceProgress + dt * 0.9);
      const easedTrace = 1 - Math.pow(1 - introTraceProgress, 3);
      traceGeo.setDrawRange(0, Math.round(easedTrace * (TRACE_SEGMENTS + 1)));

      const d = getDims();
      const { pxX, pxY, roofDiameterPx } = computeNadirRoofScreen(d.width, d.height);

      const camZ = 11.4;
      camera.position.set(0, 0, camZ);
      camera.lookAt(0, 0, 0);

      const vFovRad = THREE.MathUtils.degToRad(camera.fov);
      const visibleH = 2 * Math.tan(vFovRad / 2) * camZ;
      const visibleW = visibleH * camera.aspect;

      const heroWorldX = (pxX / d.width - 0.5) * visibleW;
      const heroWorldY = (0.5 - pxY / d.height) * visibleH;
      const heroScale =
        ((roofDiameterPx / d.height) * visibleH) / (OUTER_RADIUS * 2);

      // Gentle graceful scale-back as the pie dissolves off Kaseya's roof
      assemblyGroup.scale.setScalar(heroScale * (1 - fadeOut * 0.18));
      assemblyGroup.position.set(heroWorldX, heroWorldY, 0);

      let hoverLeanX = 0;
      let hoverLeanY = 0;
      if (hoveredIdxRef.current >= 0) {
        const hw = wedges[hoveredIdxRef.current];
        hoverLeanX = -Math.sin(hw.midAngle) * 0.22;
        hoverLeanY = Math.cos(hw.midAngle) * 0.22;
      }

      assemblyGroup.rotation.x = Math.PI / 2 + hoverLeanX + pointerParallaxY * 0.05;
      assemblyGroup.rotation.y = hoverLeanY + pointerParallaxX * 0.05;
      assemblyGroup.rotation.z = 0;

      tickGroup.rotation.y = elapsed * 0.045;
      dashGroup.rotation.y = -elapsed * 0.085;

      // Spring-whipping golden target caliper arc on hover
      if (hoveredIdxRef.current >= 0) {
        const targetAngle = wedges[hoveredIdxRef.current].midAngle;
        const delta = shortestAngleDelta(targetBracketAngle, targetAngle);
        targetBracketAngle += delta * Math.min(1, dt * 12);
        targetBracketOpacity += (0.95 - targetBracketOpacity) * Math.min(1, dt * 10);
      } else {
        targetBracketOpacity += (0 - targetBracketOpacity) * Math.min(1, dt * 8);
      }
      targetArcGroup.rotation.y = targetBracketAngle;
      targetOuterMat.opacity = targetBracketOpacity;

      if (centerMonogramRef.current) {
        const monoAlpha = clamp01(easedTrace * 1.2) * visibility;
        centerMonogramRef.current.style.opacity = monoAlpha.toFixed(3);
        centerMonogramRef.current.style.transform = `translate3d(${pxX.toFixed(1)}px, ${pxY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${(0.9 + monoAlpha * 0.1).toFixed(3)})`;
      }

      // Raycast hover check
      if (labelHoveredIdxRef.current >= 0) {
        if (hoveredIdxRef.current !== labelHoveredIdxRef.current) {
          hoveredIdxRef.current = labelHoveredIdxRef.current;
          setHoveredIdx(labelHoveredIdxRef.current);
          propsRef.current.onHoverSlice(
            KASEYA_PIE_SLICES[labelHoveredIdxRef.current]
          );
        }
        canvas.style.cursor = "pointer";
      } else if (pointerInside) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(pickableMeshes, false);
        const hitIdx =
          hits.length > 0 && typeof hits[0].object.userData.sliceIndex === "number"
            ? (hits[0].object.userData.sliceIndex as number)
            : -1;
        if (hitIdx !== hoveredIdxRef.current) {
          hoveredIdxRef.current = hitIdx;
          setHoveredIdx(hitIdx);
          propsRef.current.onHoverSlice(
            hitIdx >= 0 ? KASEYA_PIE_SLICES[hitIdx] : null
          );
          canvas.style.cursor = hitIdx >= 0 ? "pointer" : "default";
        }
      }

      // Update each rooftop 3D wedge
      for (let i = 0; i < wedges.length; i++) {
        const w = wedges[i];
        const isHovered = i === hoveredIdxRef.current;

        const targetLift =
          (isHovered ? 0.56 : 0) + Math.sin(elapsed * 1.3 + i * 1.1) * 0.02;
        const targetPush = isHovered ? 0.32 : 0;

        w.currentLift += (targetLift - w.currentLift) * Math.min(1, dt * 10);
        w.currentPush += (targetPush - w.currentPush) * Math.min(1, dt * 10);

        const dirX = Math.cos(w.midAngle);
        const dirZ = -Math.sin(w.midAngle);

        w.group.position.set(
          dirX * w.currentPush,
          w.currentLift,
          dirZ * w.currentPush
        );

        w.occMat.opacity +=
          ((isHovered ? 0.88 : 0.12) - w.occMat.opacity) * Math.min(1, dt * 10);
        w.occMat.color.lerp(
          isHovered ? hoverNavyColor : restCrystalColor,
          Math.min(1, dt * 10)
        );

        const restEdge = i % 2 === 0 ? goldEdge : navyEdge;
        w.edgeMat.color.lerp(
          isHovered ? brightGoldEdge : restEdge,
          Math.min(1, dt * 10)
        );
        w.edgeMat.opacity = isHovered ? 1 : 0.8;
        w.rimMat.opacity = isHovered ? 0.96 : 0.42;

        // Sync 3D-projected hero slice label buttons
        const btn = labelRefs.current[i];
        if (btn) {
          const labelR = (INNER_RADIUS + OUTER_RADIUS) * 0.53 + w.currentPush;
          projVec.set(
            dirX * labelR,
            w.currentLift + WEDGE_DEPTH + 0.14,
            dirZ * labelR
          );
          spinGroup.localToWorld(projVec);
          projVec.project(camera);

          const sx = (projVec.x * 0.5 + 0.5) * d.width;
          const sy = (-projVec.y * 0.5 + 0.5) * d.height;
          btn.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
        }
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("click", handleClick);
      container.removeEventListener("pointerleave", handlePointerLeave);
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
    };
  }, [progressRef]);

  const handleLabelEnter = (idx: number) => {
    labelHoveredIdxRef.current = idx;
    hoveredIdxRef.current = idx;
    setHoveredIdx(idx);
    onHoverSlice(KASEYA_PIE_SLICES[idx]);
  };

  const handleLabelLeave = () => {
    labelHoveredIdxRef.current = -1;
    hoveredIdxRef.current = -1;
    setHoveredIdx(-1);
    onHoverSlice(null);
  };

  const handleLabelClick = (idx: number) => {
    onSelectSlice(KASEYA_PIE_SLICES[idx], idx);
  };

  return (
    <div
      ref={containerRef}
      data-kaseya-pie-3d="true"
      className="relative h-full w-full select-none"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />

      <div
        ref={fallbackRef}
        aria-hidden="true"
        className="hidden pointer-events-none absolute inset-[25%] rounded-full border-2 border-[#C59A45]/75 bg-white/15"
      />

      {/* Crisp Deep-Navy & Gold JJ Monogram Medallion dead-center on Kaseya Center's roof */}
      <div
        ref={centerMonogramRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-10 flex items-center justify-center rounded-full bg-[#0B192C]/92 border border-[#DFBE78]/75 p-3.5 sm:p-5 shadow-[0_12px_36px_rgba(11,25,44,0.45)]"
        style={{
          opacity: 0,
          transform: "translate3d(50vw, 49vh, 0) translate(-50%, -50%)",
        }}
      >
        <BrandLogo variant="mark" className="h-7 sm:h-10 w-auto" />
      </div>

      {/* Projected crisp architectural labels on Kaseya Center's roof */}
      <div
        className={`pointer-events-none absolute inset-0 z-20 transition-opacity duration-300 ${
          showHeroLabels ? "opacity-100" : "opacity-0"
        }`}
      >
        {KASEYA_PIE_SLICES.map((slice, idx) => {
          const isHovered = hoveredIdx === idx;
          return (
            <button
              key={slice.id}
              ref={(el) => {
                labelRefs.current[idx] = el;
              }}
              type="button"
              data-pie-slice={slice.id}
              tabIndex={showHeroLabels ? 0 : -1}
              onMouseEnter={() => handleLabelEnter(idx)}
              onMouseLeave={handleLabelLeave}
              onFocus={() => handleLabelEnter(idx)}
              onBlur={handleLabelLeave}
              onClick={() => handleLabelClick(idx)}
              aria-label={`${slice.label} — ${slice.eyebrow}`}
              className={`${
                showHeroLabels ? "pointer-events-auto" : "pointer-events-none"
              } focus-ring absolute left-0 top-0 flex flex-col items-center justify-center text-center cursor-pointer px-1.5 py-1 group`}
              style={{
                transform: "translate3d(50vw, 49vh, 0) translate(-50%, -50%)",
              }}
            >
              <span
                className={`text-[10px] sm:text-xs font-bold tracking-[0.2em] tabular-nums transition-colors duration-200 ${
                  isHovered
                    ? "text-[#FFE49E]"
                    : "text-[#8A621A] [text-shadow:0_1px_10px_rgba(255,255,255,0.95)]"
                }`}
              >
                {slice.code}
              </span>
              <span
                className={`mt-0.5 text-[10px] sm:text-[13px] font-bold uppercase tracking-[0.1em] sm:tracking-[0.16em] whitespace-nowrap transition-all duration-200 ${
                  isHovered
                    ? "text-white scale-105"
                    : "text-[#09182E] [text-shadow:0_1px_12px_rgba(255,255,255,0.98)]"
                }`}
              >
                {slice.shortLabel}
              </span>
              <span
                aria-hidden="true"
                className={`mt-1 h-[1.5px] transition-all duration-200 ${
                  isHovered
                    ? "w-8 bg-[#FFE49E] opacity-100"
                    : "w-0 bg-[#09182E] opacity-0"
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export type { KaseyaSliceId };
