"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export interface Atlas3DAssemblyProps {
  progressRef: MutableRefObject<number>;
  ringCount: number;
  compressionRatio: number;
  selectedLayerIdx: number | null;
  pulseSignal: number;
  compact?: boolean;
  reducedMotion?: boolean;
  onLayerClick?: (layerIdx: number | null) => void;
}

interface CadPair {
  group: THREE.Group;
  occluder: THREE.Mesh;
  lines: THREE.LineSegments;
  lineMat: THREE.LineBasicMaterial;
  baseY: number;
  explodeY: number;
  layerIdx: number;
}

function createCadModule(
  geo: THREE.BufferGeometry,
  baseY: number,
  explodeY: number,
  layerIdx: number,
  edgeColor = 0xf4f1e6
): CadPair {
  const group = new THREE.Group();
  group.position.y = baseY;

  const occMat = new THREE.MeshBasicMaterial({
    color: 0x111211,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const occluder = new THREE.Mesh(geo, occMat);
  occluder.userData = { layerIdx };

  const edgesGeo = new THREE.EdgesGeometry(geo, 16);
  const lineMat = new THREE.LineBasicMaterial({
    color: edgeColor,
    transparent: true,
    opacity: 0.9,
  });
  const lines = new THREE.LineSegments(edgesGeo, lineMat);

  group.add(occluder, lines);
  return { group, occluder, lines, lineMat, baseY, explodeY, layerIdx };
}

export function Atlas3DAssembly({
  progressRef,
  ringCount,
  compressionRatio,
  selectedLayerIdx,
  pulseSignal,
  compact = false,
  reducedMotion = false,
  onLayerClick,
}: Atlas3DAssemblyProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fallbackRef = useRef<HTMLDivElement | null>(null);

  const propsRef = useRef({
    ringCount,
    compressionRatio,
    selectedLayerIdx,
    compact,
    reducedMotion,
    onLayerClick,
  });

  useEffect(() => {
    propsRef.current = {
      ringCount,
      compressionRatio,
      selectedLayerIdx,
      compact,
      reducedMotion,
      onLayerClick,
    };
  }, [
    ringCount,
    compressionRatio,
    selectedLayerIdx,
    compact,
    reducedMotion,
    onLayerClick,
  ]);

  const pulseQueueRef = useRef(0);
  const prevPulseRef = useRef(pulseSignal);
  useEffect(() => {
    if (pulseSignal !== prevPulseRef.current) {
      prevPulseRef.current = pulseSignal;
      pulseQueueRef.current += 1;
    }
  }, [pulseSignal]);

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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(dims0.width, dims0.height, false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      propsRef.current.compact ? 50 : 40,
      dims0.width / dims0.height,
      0.1,
      100
    );
    camera.position.set(0, 0.25, propsRef.current.compact ? 11.2 : 9.6);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 1.25;
    roomEnv.dispose();
    pmrem.dispose();

    const keyLight = new THREE.DirectionalLight(0xffe7b8, 2.8);
    keyLight.position.set(5, 8, 6);
    const rimLight = new THREE.DirectionalLight(0xd8dce3, 1.5);
    rimLight.position.set(-6, -3, -4);
    const coreLight = new THREE.PointLight(0xd9b360, 120, 18, 2);
    scene.add(keyLight, rimLight, coreLight);

    // Master tilted CAD Assembly Group
    const assemblyGroup = new THREE.Group();
    scene.add(assemblyGroup);

    const spinGroup = new THREE.Group();
    assemblyGroup.add(spinGroup);

    const disposables: { dispose: () => void }[] = [];

    // Build 6 Hidden-Line CAD Structural Modules (Bottom Foundation -> Top Penthouse Crown)
    const slabGeo = new THREE.CylinderGeometry(2.15, 2.32, 0.28, 8);
    const podiumGeo = new THREE.BoxGeometry(2.55, 0.72, 2.55);
    const lowerTowerGeo = new THREE.BoxGeometry(1.88, 1.15, 1.88);
    const midAtriumGeo = new THREE.CylinderGeometry(1.08, 1.14, 1.25, 8);
    const upperTowerGeo = new THREE.BoxGeometry(1.58, 1.05, 1.58);
    const crownGeo = new THREE.ConeGeometry(0.95, 0.75, 4);

    disposables.push(
      slabGeo,
      podiumGeo,
      lowerTowerGeo,
      midAtriumGeo,
      upperTowerGeo,
      crownGeo
    );

    const cadModules: CadPair[] = [
      createCadModule(slabGeo, -2.05, -3.55, 0, 0xc5a059),
      createCadModule(podiumGeo, -1.42, -2.25, 1, 0xf4f1e6),
      createCadModule(lowerTowerGeo, -0.45, -1.05, 2, 0xf4f1e6),
      createCadModule(midAtriumGeo, 0.72, 0.68, 3, 0xdfbe78),
      createCadModule(upperTowerGeo, 1.85, 2.35, 4, 0xf4f1e6),
      createCadModule(crownGeo, 2.75, 3.65, 5, 0xc5a059),
    ];

    cadModules.forEach((m) => {
      spinGroup.add(m.group);
      disposables.push(m.occluder.material as THREE.Material, m.lines.geometry, m.lineMat);
    });

    // Subtle secondary architectural vertical mullions on podium & lower tower
    const finGeo = new THREE.BoxGeometry(2.68, 0.56, 2.68);
    const finEdges = new THREE.EdgesGeometry(finGeo, 25);
    const finMat = new THREE.LineBasicMaterial({
      color: 0xf4f1e6,
      transparent: true,
      opacity: 0.25,
    });
    const finLines = new THREE.LineSegments(finEdges, finMat);
    cadModules[1].group.add(finLines);
    disposables.push(finGeo, finEdges, finMat);

    // Central Chamfered Metallic Gold Capital Core (revealed when tower explodes apart!)
    const coreGeo = new THREE.OctahedronGeometry(0.56, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0xe3be6d,
      metalness: 0.94,
      roughness: 0.14,
      clearcoat: 1.0,
      emissive: 0x8a6a32,
      emissiveIntensity: 0.4,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    const coreEdgeGeo = new THREE.EdgesGeometry(coreGeo, 12);
    const coreEdgeMat = new THREE.LineBasicMaterial({
      color: 0xfff2cc,
      transparent: true,
      opacity: 0.75,
    });
    const coreWire = new THREE.LineSegments(coreEdgeGeo, coreEdgeMat);
    const coreWrap = new THREE.Group();
    coreWrap.add(coreMesh, coreWire);
    coreWrap.position.y = 0.2;
    spinGroup.add(coreWrap);
    disposables.push(coreGeo, coreMat, coreEdgeGeo, coreEdgeMat);

    // 14 Precision CAD Settlement Timing Rings (expand & compress dynamically!)
    const MAX_RINGS = 14;
    const ringGeo = new THREE.TorusGeometry(1.52, 0.012, 6, 48);
    disposables.push(ringGeo);

    const settlementRings = Array.from({ length: MAX_RINGS }, (_, idx) => {
      const mat = new THREE.LineBasicMaterial({
        color: idx % 3 === 0 ? 0xdfbe78 : 0xf4f1e6,
        transparent: true,
        opacity: 0.55,
      });
      const edges = new THREE.EdgesGeometry(ringGeo, 20);
      const line = new THREE.LineSegments(edges, mat);
      line.rotation.x = Math.PI / 2;
      spinGroup.add(line);
      disposables.push(edges, mat);
      return { line, mat, idx };
    });

    // Expanding CAD Shock-Ring Pool on Click / Stage Pulse
    const pulseGeo = new THREE.RingGeometry(1.15, 1.18, 64);
    disposables.push(pulseGeo);
    const pulsePool = Array.from({ length: 3 }, () => {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xdfbe78,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(pulseGeo, mat);
      mesh.rotation.x = Math.PI / 2;
      mesh.visible = false;
      spinGroup.add(mesh);
      disposables.push(mat);
      return { mesh, mat, age: 99, active: false };
    });
    let pulseCursor = 0;
    const triggerPulse = () => {
      const item = pulsePool[pulseCursor % pulsePool.length];
      pulseCursor += 1;
      item.active = true;
      item.age = 0;
      item.mesh.visible = true;
      item.mesh.scale.setScalar(1);
    };

    // Minimalist Technical Point Grid Around Assembly
    const ptCount = 260;
    const ptPositions = new Float32Array(ptCount * 3);
    for (let i = 0; i < ptCount; i++) {
      const s1 = Math.sin(i * 19.31 + 3.1) * 41923.7;
      const f1 = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 47.17 + 7.9) * 28913.3;
      const f2 = s2 - Math.floor(s2);
      const s3 = Math.sin(i * 73.11 + 1.4) * 51319.9;
      const f3 = s3 - Math.floor(s3);
      ptPositions[i * 3] = (f1 - 0.5) * 14;
      ptPositions[i * 3 + 1] = (f2 - 0.5) * 10;
      ptPositions[i * 3 + 2] = (f3 - 0.5) * 8 - 1;
    }
    const ptsGeo = new THREE.BufferGeometry();
    ptsGeo.setAttribute("position", new THREE.BufferAttribute(ptPositions, 3));
    const ptsMat = new THREE.PointsMaterial({
      color: 0xc5a059,
      size: 0.04,
      transparent: true,
      opacity: 0.45,
    });
    const ptsMesh = new THREE.Points(ptsGeo, ptsMat);
    scene.add(ptsMesh);
    disposables.push(ptsGeo, ptsMat);

    // Interactive Drag-to-Orbit + Parallax State + Raycasting
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2(0, 0);
    let hoverCamX = 0;
    let hoverCamY = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let totalDragDist = 0;
    let userYawOffset = 0;
    let userPitchOffset = 0;
    let yawVelocity = 0;
    let pitchVelocity = 0;

    const onWindowPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerNDC.set(nx, ny);
      hoverCamX = nx * 0.85;
      hoverCamY = ny * 0.55;

      if (isDragging) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        totalDragDist += Math.abs(dx) + Math.abs(dy);
        yawVelocity = dx * 0.008;
        pitchVelocity = dy * 0.005;
        userYawOffset += yawVelocity;
        userPitchOffset = Math.max(
          -0.65,
          Math.min(0.65, userPitchOffset + pitchVelocity)
        );
      }
    };

    const onCanvasDown = (e: PointerEvent) => {
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      totalDragDist = 0;
    };

    const onWindowUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (totalDragDist < 6) {
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          pointerNDC.set(
            ((e.clientX - rect.left) / rect.width) * 2 - 1,
            -((e.clientY - rect.top) / rect.height) * 2 + 1
          );
          raycaster.setFromCamera(pointerNDC, camera);
          const hits = raycaster.intersectObjects(
            cadModules.map((m) => m.occluder),
            false
          );
          triggerPulse();
          const hitIdx =
            hits.length > 0
              ? (hits[0].object.userData?.layerIdx as number | undefined) ?? null
              : null;
          propsRef.current.onLayerClick?.(hitIdx);
        }
      }
    };

    window.addEventListener("pointermove", onWindowPointerMove, { passive: true });
    window.addEventListener("pointerup", onWindowUp);
    canvas.addEventListener("pointerdown", onCanvasDown);

    const resizeObserver = new ResizeObserver(() => {
      const dims = getDims();
      camera.fov = propsRef.current.compact ? 50 : 40;
      camera.aspect = dims.width / dims.height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(dims.width, dims.height, false);
    });
    resizeObserver.observe(container);

    const timer = new THREE.Timer();
    timer.connect(document);

    const goldTarget = new THREE.Color(0xdfbe78);
    const ivoryTarget = new THREE.Color(0xf4f1e6);
    const bronzeTarget = new THREE.Color(0xc5a059);

    const animate = (time?: number) => {
      timer.update(time);
      const dt = Math.min(Math.max(timer.getDelta(), 0.001), 0.05);
      const elapsed = timer.getElapsed();

      const {
        ringCount: targetRings,
        compressionRatio: compOverride,
        selectedLayerIdx: selLayer,
        compact: isCompact,
        reducedMotion: isReduced,
      } = propsRef.current;

      const p = Math.max(0, Math.min(1, progressRef.current || 0));

      if (pulseQueueRef.current > 0) {
        pulseQueueRef.current = 0;
        triggerPulse();
      }

      // Inertial decay for user drag spin
      if (!isDragging) {
        userYawOffset += yawVelocity;
        yawVelocity *= Math.exp(-dt * 4.5);
        userPitchOffset *= Math.exp(-dt * 1.4);
      }

      // Camera & Assembly Pose Choreographed Continuously Across 0..1 Scroll
      // Hero (0..0.18): slightly right & lower mist -> Rise cleanly (0.18..0.36)
      // -> Explode CAD (0.36..0.72) -> Refold & Recede (0.72..0.86) -> Exit Up (0.86..1.0)
      const introRise = THREE.MathUtils.smoothstep(p, 0.0, 0.25);
      const explodePhase =
        THREE.MathUtils.smoothstep(p, 0.32, 0.48) *
        (1 - THREE.MathUtils.smoothstep(p, 0.66, 0.75));
      const exitLift = THREE.MathUtils.smoothstep(p, 0.69, 0.80);

      const baseScale = isCompact
        ? 0.72 - exitLift * 0.45
        : 0.84 + explodePhase * 0.1 - exitLift * 0.52;
      assemblyGroup.scale.setScalar(Math.max(0.01, baseScale));
      assemblyGroup.visible = exitLift < 0.99;

      assemblyGroup.position.x = isCompact
        ? 0
        : (1 - introRise) * 1.55 + explodePhase * 0.15;
      assemblyGroup.position.y =
        -1.35 + introRise * 1.35 + exitLift * 7.5;

      // Signature AtlasMotion diagonal tilt during Exploded CAD Process (0.32..0.82)
      const targetTiltZ = -0.18 - explodePhase * 0.44;
      const targetTiltX = 0.28 + explodePhase * 0.22 + userPitchOffset;
      assemblyGroup.rotation.z +=
        (targetTiltZ - assemblyGroup.rotation.z) * (1 - Math.exp(-dt * 5));
      assemblyGroup.rotation.x +=
        (targetTiltX - assemblyGroup.rotation.x) * (1 - Math.exp(-dt * 5));

      spinGroup.rotation.y =
        (isReduced ? 0.4 : elapsed * 0.16) + p * Math.PI * 2.4 + userYawOffset;

      // Explode the 6 architectural CAD modules cleanly along local Y axis
      for (const mod of cadModules) {
        const targetY = THREE.MathUtils.lerp(mod.baseY, mod.explodeY, explodePhase);
        mod.group.position.y +=
          (targetY - mod.group.position.y) * (1 - Math.exp(-dt * 7));

        const isSel = selLayer === mod.layerIdx;
        const desiredColor = isSel
          ? goldTarget
          : mod.layerIdx === 0 || mod.layerIdx === 5
            ? bronzeTarget
            : ivoryTarget;
        mod.lineMat.color.lerp(desiredColor, 1 - Math.exp(-dt * 8));
        mod.lineMat.opacity = isSel ? 1.0 : 0.45 + explodePhase * 0.5;
      }

      // Central Metallic Gold Equity Core rotates & pulses inside exploded tower
      coreWrap.rotation.y -= dt * 0.65;
      coreWrap.rotation.x += dt * 0.25;
      const coreScale = 0.65 + explodePhase * 0.55 + compOverride * 0.35;
      coreWrap.scale.setScalar(coreScale);
      coreMat.emissiveIntensity = 0.35 + explodePhase * 0.45 + compOverride * 0.5;

      // Structured Settlement Timing Rings Spread & Compress dynamically
      const scrollComp = THREE.MathUtils.smoothstep(p, 0.54, 0.72);
      const effectiveComp = Math.max(scrollComp * 0.85, compOverride);
      const visibleRingCount = Math.max(
        3,
        Math.min(MAX_RINGS, Math.round((targetRings / 240) * 10 + 4))
      );

      for (const ring of settlementRings) {
        const active = ring.idx < visibleRingCount;
        ring.line.visible = active;
        if (!active) continue;

        const rRatio =
          visibleRingCount <= 1 ? 0.5 : ring.idx / (visibleRingCount - 1) - 0.5;
        const spreadY = rRatio * (1.2 + explodePhase * 2.4) * (1 - effectiveComp * 0.88);
        ring.line.position.y = spreadY + 0.25;
        ring.line.rotation.z = elapsed * 0.25 * (ring.idx % 2 === 0 ? 1 : -1);
        const rScale = 0.92 + Math.abs(rRatio) * 0.45 * (1 - effectiveComp * 0.45);
        ring.line.scale.setScalar(rScale);
        ring.mat.opacity = 0.22 + explodePhase * 0.58 + effectiveComp * 0.2;
      }

      // Pulse Pool
      for (const pulse of pulsePool) {
        if (!pulse.active) continue;
        pulse.age += dt * 1.4;
        if (pulse.age >= 1) {
          pulse.active = false;
          pulse.mesh.visible = false;
          pulse.mat.opacity = 0;
          continue;
        }
        pulse.mesh.scale.setScalar(1 + pulse.age * 2.6);
        pulse.mat.opacity = (1 - pulse.age) * 0.7;
      }

      // Subtle camera parallax tracking cursor
      const targetCamZ =
        (isCompact ? 11.6 : 10.2) + explodePhase * 0.75 + exitLift * 1.8;
      const camLerp = 1 - Math.exp(-dt * 4.8);
      camera.position.x += (hoverCamX - camera.position.x) * camLerp;
      camera.position.y += (0.25 + hoverCamY - camera.position.y) * camLerp;
      camera.position.z += (targetCamZ - camera.position.z) * camLerp;
      camera.lookAt(0, 0, 0);

      if (!isReduced) {
        ptsMesh.rotation.y += dt * 0.03;
      }

      renderer.render(scene, camera);
    };

    renderer.setAnimationLoop(animate);

    return () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener("pointermove", onWindowPointerMove);
      window.removeEventListener("pointerup", onWindowUp);
      canvas.removeEventListener("pointerdown", onCanvasDown);
      resizeObserver.disconnect();
      timer.disconnect();
      timer.dispose();
      disposables.forEach((d) => d.dispose());
      envRT.dispose();
      renderer.dispose();
    };
  }, [progressRef]);

  return (
    <div ref={containerRef} className="relative h-full w-full">
      <canvas
        ref={canvasRef}
        data-atlas-canvas="true"
        aria-label="Interactive 3D exploded architectural capital assembly"
        className="h-full w-full block cursor-grab active:cursor-grabbing"
      />
      <div
        ref={fallbackRef}
        aria-hidden="true"
        className="hidden pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(197,160,89,0.2)_0%,transparent_65%)]"
      />
    </div>
  );
}
