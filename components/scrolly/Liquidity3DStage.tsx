"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export type FormationMode = "helix" | "vortex" | "vault";

export interface Liquidity3DStageProps {
  totalPayments: number;
  monthly: number;
  formation: FormationMode;
  progressRef: MutableRefObject<number>;
  velocityRef: MutableRefObject<number>;
  burstSignal: number;
  focusedMilestoneIndex: number | null;
  compact?: boolean;
  reducedMotion?: boolean;
  onCoreClick?: (hitCore: boolean) => void;
}

const MAX_BARS = 420;
const SHOCKWAVE_POOL = 4;

interface BarSeed {
  arcHeight: number;
  arcSign: number;
  spinSpeed: number;
  phaseOffset: number;
  radialJitter: number;
}

function createBarSeeds(): BarSeed[] {
  const seeds: BarSeed[] = [];
  for (let i = 0; i < MAX_BARS; i++) {
    const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    const frac = s - Math.floor(s);
    const s2 = Math.sin(i * 45.164 + 19.71) * 29831.127;
    const frac2 = s2 - Math.floor(s2);
    seeds.push({
      arcHeight: 1.4 + frac * 2.8,
      arcSign: i % 2 === 0 ? 1 : -1,
      spinSpeed: 1.5 + frac2 * 4.5,
      phaseOffset: frac * Math.PI * 2,
      radialJitter: (frac2 - 0.5) * 0.45,
    });
  }
  return seeds;
}

function createGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, "rgba(255, 250, 232, 1)");
    grad.addColorStop(0.22, "rgba(243, 212, 138, 0.85)");
    grad.addColorStop(0.52, "rgba(197, 160, 89, 0.34)");
    grad.addColorStop(0.8, "rgba(138, 106, 50, 0.08)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function computeRestingPosition(
  mode: FormationMode,
  idx: number,
  total: number,
  seed: BarSeed,
  compact: boolean,
  outVec: THREE.Vector3
): void {
  const safeTotal = Math.max(12, total);
  const ratio = safeTotal === 1 ? 0 : idx / (safeTotal - 1);
  const spanX = compact ? 7.6 : 10.4;

  if (mode === "helix") {
    const strand = idx % 2 === 0 ? 0 : Math.PI;
    const x = (ratio - 0.5) * spanX;
    const twist = ratio * Math.PI * 4.5 + strand;
    const r = compact ? 1.0 : 1.32;
    outVec.set(
      x,
      Math.sin(twist) * r + seed.radialJitter * 0.25 - 0.25,
      Math.cos(twist) * r * 0.85 - 0.2
    );
    return;
  }

  if (mode === "vortex") {
    const turns = 4.6;
    const angle = ratio * Math.PI * 2 * turns + (idx % 3) * ((Math.PI * 2) / 3);
    const radius = (compact ? 1.35 : 1.65) + ratio * (compact ? 2.3 : 3.6);
    const zDepth = (0.5 - ratio) * 4.2;
    outVec.set(
      Math.cos(angle) * radius,
      Math.sin(angle) * radius * 0.62 - 0.2,
      zDepth
    );
    return;
  }

  // "vault": monumental twin concentric sovereign colonnade around core
  const ringIdx = idx % 2;
  const halfCount = Math.max(1, Math.ceil(safeTotal / 2));
  const ringPos = Math.floor(idx / 2) / halfCount;
  const angle = ringPos * Math.PI * 2;
  const radius =
    ringIdx === 0 ? (compact ? 2.45 : 3.35) : compact ? 3.2 : 4.45;
  const tierY =
    Math.sin(angle * 4) * 0.36 + (ringIdx === 0 ? -0.35 : 0.12);
  outVec.set(Math.cos(angle) * radius, tierY, Math.sin(angle) * radius * 0.7);
}

export function Liquidity3DStage({
  totalPayments,
  monthly,
  formation,
  progressRef,
  velocityRef,
  burstSignal,
  focusedMilestoneIndex,
  compact = false,
  reducedMotion = false,
  onCoreClick,
}: Liquidity3DStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fallbackRef = useRef<HTMLDivElement | null>(null);

  const propsRef = useRef({
    totalPayments,
    monthly,
    formation,
    focusedMilestoneIndex,
    compact,
    reducedMotion,
    onCoreClick,
  });

  useEffect(() => {
    propsRef.current = {
      totalPayments,
      monthly,
      formation,
      focusedMilestoneIndex,
      compact,
      reducedMotion,
      onCoreClick,
    };
  }, [
    totalPayments,
    monthly,
    formation,
    focusedMilestoneIndex,
    compact,
    reducedMotion,
    onCoreClick,
  ]);

  const burstQueueRef = useRef<number>(0);
  const prevBurstSignalRef = useRef<number>(burstSignal);

  useEffect(() => {
    if (burstSignal !== prevBurstSignalRef.current) {
      prevBurstSignalRef.current = burstSignal;
      burstQueueRef.current += 1;
    }
  }, [burstSignal]);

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
      if (fallbackRef.current) {
        fallbackRef.current.classList.remove("hidden");
      }
      return;
    }

    const getDims = () => ({
      width: Math.max(1, container.clientWidth),
      height: Math.max(1, container.clientHeight),
    });

    const initialDims = getDims();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initialDims.width, initialDims.height, false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      propsRef.current.compact ? 56 : 45,
      initialDims.width / initialDims.height,
      0.1,
      100
    );
    camera.position.set(0, 0.55, propsRef.current.compact ? 13.8 : 11.4);

    // Metallic studio reflections via PMREM RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 1.35;
    roomEnv.dispose();
    pmrem.dispose();

    // Cinematic three-point lighting + dynamic vault core point light
    const keyLight = new THREE.DirectionalLight(0xffe7b8, 3.1);
    keyLight.position.set(6, 7, 6);

    const rimLight = new THREE.DirectionalLight(0x4f82c4, 1.85);
    rimLight.position.set(-7, -3, -5);

    const fillLight = new THREE.DirectionalLight(0xfff1d6, 1.05);
    fillLight.position.set(0, 2.5, 8);

    const corePointLight = new THREE.PointLight(0xffcf6e, 145, 30, 2);
    corePointLight.position.set(0, 0, 0.5);

    scene.add(keyLight, rimLight, fillLight, corePointLight);

    // Central Capital Singularity Core + Gyroscopic Vault Rings
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    const coreGeo = new THREE.IcosahedronGeometry(1.08, 2);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0xffd77e,
      metalness: 0.95,
      roughness: 0.09,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      emissive: 0xc5a059,
      emissiveIntensity: 0.45,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(coreMesh);

    const cageGeo = new THREE.IcosahedronGeometry(1.26, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: 0xf9e5ab,
      wireframe: true,
      transparent: true,
      opacity: 0.46,
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    coreGroup.add(cageMesh);

    const ringGeos: THREE.TorusGeometry[] = [
      new THREE.TorusGeometry(1.68, 0.028, 16, 96),
      new THREE.TorusGeometry(2.18, 0.022, 16, 96),
      new THREE.TorusGeometry(2.72, 0.017, 16, 96),
    ];
    const ringMats: THREE.MeshPhysicalMaterial[] = [
      new THREE.MeshPhysicalMaterial({
        color: 0xf7dca0,
        metalness: 0.94,
        roughness: 0.14,
        clearcoat: 1.0,
        emissive: 0x8a6a32,
        emissiveIntensity: 0.25,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xc5a059,
        metalness: 0.92,
        roughness: 0.16,
        clearcoat: 1.0,
        emissive: 0x6d5220,
        emissiveIntensity: 0.22,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xffe9b5,
        metalness: 0.95,
        roughness: 0.12,
        clearcoat: 1.0,
        emissive: 0x8a6a32,
        emissiveIntensity: 0.2,
      }),
    ];
    const gyroRings: THREE.Mesh[] = ringGeos.map((geo, idx) => {
      const mesh = new THREE.Mesh(geo, ringMats[idx]);
      mesh.rotation.x = idx === 0 ? 1.1 : idx === 1 ? -0.75 : 0.4;
      mesh.rotation.y = idx === 0 ? 0.35 : idx === 1 ? 1.05 : -0.6;
      coreGroup.add(mesh);
      return mesh;
    });

    // Optical bloom aura sprite around center
    const glowTexture = createGlowSpriteTexture();
    const glowSpriteMat = new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0xffd782,
      transparent: true,
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const glowSprite = new THREE.Sprite(glowSpriteMat);
    glowSprite.scale.set(5.4, 5.4, 1);
    coreGroup.add(glowSprite);

    // Instanced 3D Gold Payment Bullion Pillars (up to 420 bars)
    const barGeo = new THREE.CylinderGeometry(0.064, 0.064, 0.42, 6);
    const barMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.96,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      emissive: 0x5c3e10,
      emissiveIntensity: 0.16,
    });
    const barsMesh = new THREE.InstancedMesh(barGeo, barMat, MAX_BARS);
    barsMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    barsMesh.frustumCulled = false;
    barsMesh.count = Math.max(
      12,
      Math.min(MAX_BARS, propsRef.current.totalPayments)
    );
    scene.add(barsMesh);

    const barSeeds = createBarSeeds();
    const currentPositions = new Float32Array(MAX_BARS * 3);
    const tmpVec = new THREE.Vector3();
    const tmpDummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();
    const ivoryColor = new THREE.Color(0xe6c88a);
    const goldColor = new THREE.Color(0xc59234);
    const peakGoldColor = new THREE.Color(0xffe69c);

    for (let i = 0; i < MAX_BARS; i++) {
      barsMesh.setColorAt(i, ivoryColor);
      computeRestingPosition(
        propsRef.current.formation,
        i,
        barsMesh.count,
        barSeeds[i],
        propsRef.current.compact,
        tmpVec
      );
      currentPositions[i * 3] = tmpVec.x;
      currentPositions[i * 3 + 1] = tmpVec.y;
      currentPositions[i * 3 + 2] = tmpVec.z;
    }
    if (barsMesh.instanceColor) {
      barsMesh.instanceColor.needsUpdate = true;
    }

    // Shockwave Ring Pool
    const shockGeo = new THREE.TorusGeometry(1, 0.032, 12, 84);
    const shockRings = Array.from({ length: SHOCKWAVE_POOL }, () => {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xf5d487,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(shockGeo, mat);
      mesh.visible = false;
      scene.add(mesh);
      return { mesh, mat, age: 99, active: false };
    });
    let shockCursor = 0;
    const triggerShockwave = () => {
      const ring = shockRings[shockCursor % SHOCKWAVE_POOL];
      shockCursor += 1;
      ring.active = true;
      ring.age = 0;
      ring.mesh.visible = true;
      ring.mesh.scale.setScalar(0.75);
      ring.mesh.rotation.x = (Math.random() - 0.5) * 0.45;
      ring.mesh.rotation.y = (Math.random() - 0.5) * 0.45;
    };

    // Shimmering 3D Stardust Starfield
    const starCount = propsRef.current.compact ? 320 : 900;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const sA = Math.sin(i * 19.31 + 3.1) * 31991.7;
      const fA = sA - Math.floor(sA);
      const sB = Math.sin(i * 71.13 + 9.7) * 51319.3;
      const fB = sB - Math.floor(sB);
      const sC = Math.sin(i * 37.89 + 5.4) * 19381.9;
      const fC = sC - Math.floor(sC);

      starPositions[i * 3] = (fA - 0.5) * 24;
      starPositions[i * 3 + 1] = (fB - 0.5) * 14;
      starPositions[i * 3 + 2] = (fC - 0.5) * 14 - 2;

      const isSapphire = i % 7 === 0;
      const c = isSapphire
        ? tmpColor.setHex(0x88b2ea)
        : i % 3 === 0
          ? tmpColor.setHex(0xfff1c9)
          : tmpColor.setHex(0xc5a059);
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(starPositions, 3)
    );
    starGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: propsRef.current.compact ? 0.19 : 0.16,
      map: glowTexture,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: true,
    });
    const starsMesh = new THREE.Points(starGeo, starMat);
    scene.add(starsMesh);

    // Pointer + Raycasting state
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2(0, 0);
    let targetCamX = 0;
    let targetCamY = 0;
    let isHovering3D = false;
    let burstImpulse = 0;
    let prevProgressForShock = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerNDC.set(nx, ny);
      targetCamX = Math.max(-1.3, Math.min(1.3, nx * 1.15));
      targetCamY = Math.max(-0.85, Math.min(0.85, ny * 0.75));
    };

    const handleCanvasPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerNDC.set(nx, ny);
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects([coreMesh, barsMesh], false);
      const hitCore = hits.some((h) => h.object === coreMesh);

      burstImpulse = 1.0;
      triggerShockwave();
      propsRef.current.onCoreClick?.(hitCore);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    canvas.addEventListener("pointerdown", handleCanvasPointerDown);

    const resizeObserver = new ResizeObserver(() => {
      const dims = getDims();
      camera.fov = propsRef.current.compact ? 56 : 45;
      camera.aspect = dims.width / dims.height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(dims.width, dims.height, false);
    });
    resizeObserver.observe(container);

    const timer = new THREE.Timer();
    timer.connect(document);

    const animate = (time?: number) => {
      timer.update(time);
      const rawDt = timer.getDelta();
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
      const elapsed = timer.getElapsed();

      const {
        totalPayments: activeTotal,
        monthly: activeMonthly,
        formation: activeFormation,
        focusedMilestoneIndex: focusedIdx,
        compact: isCompact,
        reducedMotion: isReduced,
      } = propsRef.current;

      const progress = Math.max(0, Math.min(1, progressRef.current || 0));
      const velocityBoost = Math.min(
        2.5,
        Math.abs(velocityRef.current || 0) / 1400
      );

      // Consume queued bursts from React buttons / milestone clicks / estimator edits
      if (burstQueueRef.current > 0) {
        burstQueueRef.current = 0;
        burstImpulse = 1.0;
        triggerShockwave();
      }

      // Auto shockwave when crossing 0.78 threshold downward
      if (prevProgressForShock < 0.78 && progress >= 0.78) {
        burstImpulse = Math.max(burstImpulse, 0.9);
        triggerShockwave();
      }
      prevProgressForShock = progress;

      burstImpulse = Math.max(0, burstImpulse - dt * 1.45);

      // Raycast hover check every frame (cheap against 1 core + instancedMesh bounding check)
      raycaster.setFromCamera(pointerNDC, camera);
      const coreHit = raycaster.intersectObject(coreMesh, false);
      const nextHover = coreHit.length > 0;
      if (nextHover !== isHovering3D) {
        isHovering3D = nextHover;
        canvas.style.cursor = isHovering3D ? "pointer" : "grab";
      }

      // Sync dynamic instance count from estimator
      const targetBarCount = Math.max(12, Math.min(MAX_BARS, activeTotal));
      if (barsMesh.count !== targetBarCount) {
        barsMesh.count = targetBarCount;
      }

      // Monthly payout subtly governs bar thickness & luminosity
      const monthlyFactor = Math.min(
        1.45,
        Math.max(0.72, 0.76 + (activeMonthly / 15000) * 0.68)
      );

      // Camera choreography across scroll progress + pointer parallax
      const scrollCamZ =
        (isCompact ? 13.8 : 11.4) -
        Math.sin(Math.min(1, progress / 0.85) * Math.PI) * 1.9 -
        progress * 1.65 -
        burstImpulse * 0.55;
      const scrollCamX =
        Math.sin(progress * Math.PI * 1.6) * (isCompact ? 0.55 : 1.35) +
        targetCamX * (isCompact ? 0.8 : 1.75);
      const scrollCamY =
        0.55 -
        progress * 0.35 +
        targetCamY * (isCompact ? 0.65 : 1.15);

      const camLerp = 1 - Math.exp(-dt * 5.2);
      camera.position.x += (scrollCamX - camera.position.x) * camLerp;
      camera.position.y += (scrollCamY - camera.position.y) * camLerp;
      camera.position.z += (scrollCamZ - camera.position.z) * camLerp;
      camera.lookAt(0, 0, 0);

      // Animate Central Core & Gyroscopic Vault Rings
      const coreGrowth = THREE.MathUtils.smoothstep(progress, 0.52, 0.92);
      const hoverScale = isHovering3D ? 0.08 : 0;
      const baseCoreScale =
        0.44 + coreGrowth * 0.84 + burstImpulse * 0.28 + hoverScale;
      coreGroup.scale.setScalar(baseCoreScale);

      const spinMult = isReduced
        ? 0.1
        : 1 + progress * 2.1 + velocityBoost * 1.4 + burstImpulse * 3.2;

      coreMesh.rotation.y += dt * 0.55 * spinMult;
      coreMesh.rotation.x += dt * 0.25 * spinMult;
      cageMesh.rotation.y -= dt * 0.42 * spinMult;
      cageMesh.rotation.z += dt * 0.3 * spinMult;

      gyroRings[0].rotation.z += dt * 0.92 * spinMult;
      gyroRings[0].rotation.x += dt * 0.22 * spinMult;
      gyroRings[1].rotation.x -= dt * 1.15 * spinMult;
      gyroRings[1].rotation.y += dt * 0.35 * spinMult;
      gyroRings[2].rotation.y += dt * 1.38 * spinMult;
      gyroRings[2].rotation.z -= dt * 0.28 * spinMult;

      coreMat.emissiveIntensity =
        0.42 + coreGrowth * 0.72 + burstImpulse * 0.95 + (isHovering3D ? 0.3 : 0);
      corePointLight.intensity =
        140 + coreGrowth * 240 + burstImpulse * 380;
      glowSpriteMat.opacity = Math.min(
        0.95,
        0.44 + coreGrowth * 0.36 + burstImpulse * 0.25
      );
      const coronaSize =
        4.8 + coreGrowth * 3.2 + burstImpulse * 2.4 + Math.sin(elapsed * 2.4) * 0.22;
      glowSprite.scale.set(coronaSize, coronaSize, 1);

      // Animate Instanced Gold Monoliths (Morph formation + Gravitational Collapse)
      const collapseGlobal = THREE.MathUtils.smoothstep(progress, 0.44, 0.88);
      const morphLerp = 1 - Math.exp(-dt * 6.5);

      for (let i = 0; i < targetBarCount; i++) {
        const seed = barSeeds[i];
        const ratio = targetBarCount === 1 ? 0 : i / (targetBarCount - 1);
        const detachOrder = 1 - ratio;

        computeRestingPosition(
          activeFormation,
          i,
          targetBarCount,
          seed,
          isCompact,
          tmpVec
        );

        const ix = i * 3;
        currentPositions[ix] += (tmpVec.x - currentPositions[ix]) * morphLerp;
        currentPositions[ix + 1] +=
          (tmpVec.y - currentPositions[ix + 1]) * morphLerp;
        currentPositions[ix + 2] +=
          (tmpVec.z - currentPositions[ix + 2]) * morphLerp;

        const rx = currentPositions[ix];
        const ry = currentPositions[ix + 1];
        const rz = currentPositions[ix + 2];

        // Idle harmonic float + burst outward ripple
        const bobY = isReduced
          ? 0
          : Math.sin(elapsed * 1.65 + seed.phaseOffset + ratio * 6) * 0.14;
        const burstPush = 1 + burstImpulse * 0.16;

        // Per-bar gravitational collapse timing (far-future detach first)
        const staggerStart = detachOrder * 0.38;
        const localCollapseRaw = Math.max(
          0,
          Math.min(
            1,
            (collapseGlobal - staggerStart) / Math.max(0.01, 1 - staggerStart)
          )
        );
        const t =
          localCollapseRaw *
          localCollapseRaw *
          (0.35 + 0.65 * localCollapseRaw);

        // Quadratic 3D arc curving through vortex space toward (0,0,0)
        const ctrlAngle = ratio * Math.PI * 3 + seed.arcSign * 0.8;
        const cx = rx * 0.45 + Math.cos(ctrlAngle) * seed.arcHeight * 0.55;
        const cy = ry * 0.45 + seed.arcSign * seed.arcHeight * 0.72;
        const cz = rz * 0.45 + Math.sin(ctrlAngle) * 1.9;

        const omt = 1 - t;
        const px = omt * omt * rx * burstPush + 2 * omt * t * cx;
        const py = omt * omt * (ry + bobY) * burstPush + 2 * omt * t * cy;
        const pz = omt * omt * rz * burstPush + 2 * omt * t * cz;

        // Check if near focused milestone ratio
        let milestoneBoost = 0;
        if (focusedIdx !== null) {
          const milestoneRatios = [0.24, 0.52, 0.8];
          const targetR = milestoneRatios[focusedIdx] ?? 0.5;
          const dist = Math.abs(ratio - targetR);
          if (dist < 0.085) {
            milestoneBoost = (1 - dist / 0.085) * 0.65;
          }
        }

        const scaleFade = Math.max(0.001, 1 - Math.max(0, (t - 0.8) / 0.2));
        const sx =
          monthlyFactor * scaleFade * (1 + milestoneBoost * 0.55 + burstImpulse * 0.12);
        const sy =
          (activeFormation === "vault" ? 1.55 : 1.0) *
          scaleFade *
          (1 + milestoneBoost * 0.8);

        tmpDummy.position.set(
          px,
          py + milestoneBoost * 0.55,
          pz + milestoneBoost * 0.45
        );
        tmpDummy.rotation.set(
          isReduced ? 0 : Math.sin(elapsed + seed.phaseOffset) * 0.28 + t * seed.spinSpeed,
          isReduced ? 0 : elapsed * 0.45 + ratio * 2.5 + t * seed.spinSpeed * 1.4,
          t * 2.2 * seed.arcSign
        );
        tmpDummy.scale.set(sx, sy, sx);
        tmpDummy.updateMatrix();
        barsMesh.setMatrixAt(i, tmpDummy.matrix);

        // Dynamic metallic color shift: champagne-ivory -> radiant molten gold
        const goldMix = Math.min(1, ratio * 0.55 + localCollapseRaw * 0.85);
        tmpColor.copy(ivoryColor).lerp(goldColor, goldMix);
        if (milestoneBoost > 0.1 || burstImpulse > 0.15) {
          tmpColor.lerp(
            peakGoldColor,
            Math.min(1, milestoneBoost * 0.85 + burstImpulse * 0.65)
          );
        }
        barsMesh.setColorAt(i, tmpColor);
      }

      barsMesh.instanceMatrix.needsUpdate = true;
      if (barsMesh.instanceColor) {
        barsMesh.instanceColor.needsUpdate = true;
      }

      // Animate Shockwave Pool
      for (const ring of shockRings) {
        if (!ring.active) continue;
        ring.age += dt * 1.25;
        if (ring.age >= 1) {
          ring.active = false;
          ring.mesh.visible = false;
          ring.mat.opacity = 0;
          continue;
        }
        const eased = 1 - Math.pow(1 - ring.age, 3);
        ring.mesh.scale.setScalar(0.8 + eased * 7.8);
        ring.mat.opacity = (1 - ring.age) * 0.78;
      }

      // Animate Starfield
      if (!isReduced) {
        starsMesh.rotation.y += dt * (0.045 + progress * 0.08 + burstImpulse * 0.18);
        starsMesh.rotation.x = Math.sin(elapsed * 0.25) * 0.06;
      }
      const starScale = 1 + burstImpulse * 0.14;
      starsMesh.scale.setScalar(starScale);

      renderer.render(scene, camera);
    };

    renderer.setAnimationLoop(animate);

    return () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerdown", handleCanvasPointerDown);
      resizeObserver.disconnect();
      timer.disconnect();
      timer.dispose();

      coreGeo.dispose();
      coreMat.dispose();
      cageGeo.dispose();
      cageMat.dispose();
      ringGeos.forEach((g) => g.dispose());
      ringMats.forEach((m) => m.dispose());
      glowSpriteMat.dispose();
      glowTexture.dispose();
      barGeo.dispose();
      barMat.dispose();
      shockGeo.dispose();
      shockRings.forEach((r) => r.mat.dispose());
      starGeo.dispose();
      starMat.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, [progressRef, velocityRef]);

  return (
    <div ref={containerRef} className="relative h-full w-full">
      <canvas
        ref={canvasRef}
        data-three-stage="true"
        aria-label="Interactive 3D structured settlement liquidity visualization"
        className="h-full w-full block cursor-grab active:cursor-grabbing"
      />
      <div
        ref={fallbackRef}
        aria-hidden="true"
        className="hidden pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(223,190,120,0.32)_0%,rgba(197,160,89,0.12)_35%,transparent_70%)]"
      />
    </div>
  );
}
