"use client";

import {
  Component,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  Sparkles,
} from "@react-three/drei";
import * as THREE from "three";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

interface CakeSceneProps {
  isCut: boolean;
  knifePicked: boolean;
  candlesLit: boolean[];
  onPickKnife: () => void;
  onCutProgress: (progress: number) => void;
  onCutComplete: () => void;
}

const WEDGE_ANGLE = 0.54; // ~31 degree slice
const WEDGE_MID = WEDGE_ANGLE / 2;

function createSectorGeometry(
  radius: number,
  height: number,
  startAngle: number,
  endAngle: number,
  bevel = true
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(Math.cos(startAngle) * radius, Math.sin(startAngle) * radius);
  shape.absarc(0, 0, radius, startAngle, endAngle, false);
  shape.lineTo(0, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: bevel,
    bevelThickness: bevel ? 0.022 : 0,
    bevelSize: bevel ? 0.018 : 0,
    bevelSegments: bevel ? 4 : 1,
    curveSegments: 56,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function createGanacheShellGeometry(
  innerRadius: number,
  outerRadius: number,
  height: number,
  startAngle: number,
  endAngle: number
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(
    Math.cos(startAngle) * innerRadius,
    Math.sin(startAngle) * innerRadius
  );
  shape.lineTo(
    Math.cos(startAngle) * outerRadius,
    Math.sin(startAngle) * outerRadius
  );
  shape.absarc(0, 0, outerRadius, startAngle, endAngle, false);
  shape.lineTo(
    Math.cos(endAngle) * innerRadius,
    Math.sin(endAngle) * innerRadius
  );
  shape.absarc(0, 0, innerRadius, endAngle, startAngle, true);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.016,
    bevelSegments: 4,
    curveSegments: 56,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function createKnifeBladeGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(1.25, 0);
  shape.quadraticCurveTo(1.42, 0.01, 1.48, 0.075);
  shape.quadraticCurveTo(1.1, 0.145, 0.02, 0.145);
  shape.lineTo(0, 0.12);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function createChocolateSpongeTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#331910";
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1100; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 0.6 + Math.random() * 1.9;
    ctx.fillStyle =
      i % 2 === 0 ? "rgba(22, 10, 6, 0.42)" : "rgba(88, 48, 30, 0.3)";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface TierSpec {
  radius: number;
  height: number;
  yBase: number;
  dripCount: number;
}

const TIERS: TierSpec[] = [
  { radius: 1.48, height: 0.74, yBase: 0.14, dripCount: 28 },
  { radius: 1.08, height: 0.62, yBase: 0.865, dripCount: 22 },
  { radius: 0.72, height: 0.52, yBase: 1.47, dripCount: 16 },
];

function BelgianChocolateTier({
  spec,
  startAngle,
  endAngle,
  spongeTex,
}: {
  spec: TierSpec;
  startAngle: number;
  endAngle: number;
  spongeTex: THREE.CanvasTexture | null;
}) {
  const coreRadius = spec.radius - 0.055;
  const ganacheTopHeight = 0.065;
  const innerHeight = spec.height - ganacheTopHeight;

  const spongeLayerH = innerHeight * 0.255;
  const creamLayerH = innerHeight * 0.117;

  const geos = useMemo(() => {
    const shell = createGanacheShellGeometry(
      coreRadius,
      spec.radius,
      spec.height,
      startAngle,
      endAngle
    );
    const topCap = createSectorGeometry(
      spec.radius,
      ganacheTopHeight,
      startAngle,
      endAngle,
      true
    );
    const sponge = createSectorGeometry(
      coreRadius,
      spongeLayerH,
      startAngle,
      endAngle,
      false
    );
    const cream = createSectorGeometry(
      coreRadius,
      creamLayerH,
      startAngle,
      endAngle,
      false
    );
    return { shell, topCap, sponge, cream };
  }, [
    coreRadius,
    spec.radius,
    spec.height,
    startAngle,
    endAngle,
    spongeLayerH,
    creamLayerH,
  ]);

  useEffect(() => {
    return () => {
      geos.shell.dispose();
      geos.topCap.dispose();
      geos.sponge.dispose();
      geos.cream.dispose();
    };
  }, [geos]);

  const y1 = 0;
  const y2 = spongeLayerH;
  const y3 = y2 + creamLayerH;
  const y4 = y3 + spongeLayerH;
  const y5 = y4 + creamLayerH;

  return (
    <group position={[0, spec.yBase, 0]}>
      {/* Smooth Dark Belgian Chocolate Ganache Outer Coat */}
      <mesh geometry={geos.shell} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#24110b"
          roughness={0.32}
          metalness={0.04}
          clearcoat={0.55}
          clearcoatRoughness={0.26}
        />
      </mesh>

      {/* Smooth Satin Dark Chocolate Ganache Top */}
      <mesh
        geometry={geos.topCap}
        position={[0, innerHeight, 0]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color="#1f0e09"
          roughness={0.28}
          metalness={0.04}
          clearcoat={0.62}
          clearcoatRoughness={0.22}
        />
      </mesh>

      {/* Internal 3D Dark Chocolate Sponge & Whipped Ganache Cream Layers */}
      <mesh geometry={geos.sponge} position={[0, y1, 0]} receiveShadow>
        <meshStandardMaterial
          color="#361a10"
          map={spongeTex ?? undefined}
          roughness={0.86}
        />
      </mesh>
      <mesh geometry={geos.cream} position={[0, y2, 0]} receiveShadow>
        <meshStandardMaterial color="#59311e" roughness={0.52} />
      </mesh>
      <mesh geometry={geos.sponge} position={[0, y3, 0]} receiveShadow>
        <meshStandardMaterial
          color="#361a10"
          map={spongeTex ?? undefined}
          roughness={0.86}
        />
      </mesh>
      <mesh geometry={geos.cream} position={[0, y4, 0]} receiveShadow>
        <meshStandardMaterial color="#59311e" roughness={0.52} />
      </mesh>
      <mesh geometry={geos.sponge} position={[0, y5, 0]} receiveShadow>
        <meshStandardMaterial
          color="#361a10"
          map={spongeTex ?? undefined}
          roughness={0.86}
        />
      </mesh>
    </group>
  );
}

function createChocolateShardGeometry(w: number, h: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, 0);
  shape.lineTo(w / 2, 0);
  shape.lineTo(w * 0.12, h);
  shape.lineTo(-w * 0.25, h * 0.78);
  shape.closePath();

  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2,
  });
}

/**
 * Refined patisserie top garnish: 4 thin curved milk-chocolate curls,
 * 3 crisp angular dark-chocolate shards, and subtle champagne-gold leaf flecks.
 */
function PatisserieGarnish() {
  const shard1 = useMemo(() => createChocolateShardGeometry(0.18, 0.28), []);
  const shard2 = useMemo(() => createChocolateShardGeometry(0.15, 0.22), []);

  useEffect(() => {
    return () => {
      shard1.dispose();
      shard2.dispose();
    };
  }, [shard1, shard2]);

  const curls = [
    { pos: [-0.18, 2.02, -0.14] as [number, number, number], rot: [0.2, 0.4, 0.95] as [number, number, number] },
    { pos: [-0.04, 2.02, -0.22] as [number, number, number], rot: [-0.15, 1.1, 1.05] as [number, number, number] },
    { pos: [0.12, 2.02, -0.16] as [number, number, number], rot: [0.1, -0.6, 0.9] as [number, number, number] },
    { pos: [-0.12, 2.02, 0.02] as [number, number, number], rot: [0.25, 0.8, 1.1] as [number, number, number] },
  ];

  return (
    <group>
      {/* Thin Curved Milk-Chocolate Curls */}
      {curls.map((c, idx) => (
        <mesh
          key={idx}
          position={c.pos}
          rotation={c.rot}
          castShadow
        >
          <cylinderGeometry args={[0.045, 0.045, 0.14, 18, 1, true, 0, Math.PI * 1.15]} />
          <meshPhysicalMaterial
            color="#5a321d"
            roughness={0.34}
            clearcoat={0.45}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Crisp Angular Dark-Chocolate Shards */}
      <mesh
        geometry={shard1}
        position={[-0.1, 1.98, -0.28]}
        rotation={[-0.18, 0.25, -0.08]}
        castShadow
      >
        <meshPhysicalMaterial color="#1f0e09" roughness={0.28} clearcoat={0.55} />
      </mesh>
      <mesh
        geometry={shard2}
        position={[0.06, 1.98, -0.24]}
        rotation={[-0.22, -0.35, 0.1]}
        castShadow
      >
        <meshPhysicalMaterial color="#381c10" roughness={0.32} clearcoat={0.5} />
      </mesh>

      {/* Subtle Edible Champagne-Gold Leaf Flecks */}
      <mesh position={[-0.06, 2.04, -0.12]} rotation={[0.4, 0.7, 0.2]} scale={[1, 0.15, 0.7]}>
        <dodecahedronGeometry args={[0.022, 0]} />
        <meshStandardMaterial color="#e8ca92" metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh position={[0.14, 2.03, -0.06]} rotation={[0.2, 1.1, 0.5]} scale={[0.9, 0.15, 0.8]}>
        <dodecahedronGeometry args={[0.018, 0]} />
        <meshStandardMaterial color="#e8ca92" metalness={0.92} roughness={0.18} />
      </mesh>
    </group>
  );
}

function Candle({
  position,
  isLit,
  isCut,
  phase,
}: {
  position: [number, number, number];
  isLit: boolean;
  isCut: boolean;
  phase: number;
}) {
  const flameRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const smokeRef = useRef<THREE.Group>(null);
  const smokeTimeRef = useRef(0);

  useEffect(() => {
    if (!isLit) {
      smokeTimeRef.current = 0;
    }
  }, [isLit]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime() + phase;
    if (flameRef.current) {
      if (isLit) {
        const flicker = 1 + Math.sin(t * 11) * 0.1 + Math.cos(t * 17) * 0.06;
        const boost = isCut ? 1.35 : 1;
        flameRef.current.visible = true;
        flameRef.current.scale.set(0.85 * boost, flicker * boost, 0.85 * boost);
      } else {
        flameRef.current.scale.lerp(new THREE.Vector3(0.001, 0.001, 0.001), 0.25);
        if (flameRef.current.scale.y < 0.05) {
          flameRef.current.visible = false;
        }
      }
    }
    if (lightRef.current) {
      const targetIntensity = isLit
        ? (isCut ? 2.4 : 1.05) + Math.sin(t * 13) * 0.18
        : 0;
      lightRef.current.intensity +=
        (targetIntensity - lightRef.current.intensity) * 0.18;
    }
    if (smokeRef.current) {
      if (!isLit && smokeTimeRef.current < 2.6) {
        smokeTimeRef.current += delta;
        smokeRef.current.visible = true;
        const st = smokeTimeRef.current;
        smokeRef.current.children.forEach((p, idx) => {
          const offset = idx * 0.22;
          const age = Math.max(0, st - offset);
          p.position.set(
            Math.sin(age * 2.5 + idx + phase) * 0.045,
            0.46 + age * 0.34,
            Math.cos(age * 2.0 + idx) * 0.03
          );
          const s =
            age > 0
              ? Math.max(0.001, Math.sin(Math.min(1, age / 2.0) * Math.PI) * 1.1)
              : 0.001;
          p.scale.setScalar(s);
        });
      } else {
        smokeRef.current.visible = false;
      }
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.028, 0.032, 0.4, 16]} />
        <meshStandardMaterial color="#f5ede0" roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.04, 0.042, 0.036, 16]} />
        <meshStandardMaterial color="#C9A878" metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.0045, 0.0045, 0.045, 8]} />
        <meshStandardMaterial color="#1a1216" />
      </mesh>
      <mesh ref={flameRef} position={[0, 0.49, 0]}>
        <coneGeometry args={[0.028, 0.1, 14]} />
        <meshBasicMaterial color="#ffe29a" />
      </mesh>
      <pointLight
        ref={lightRef}
        position={[0, 0.54, 0]}
        color="#ffcf78"
        intensity={1.05}
        distance={3.6}
        decay={2}
      />
      <group ref={smokeRef} visible={false}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[0, 0.46, 0]}>
            <sphereGeometry args={[0.026, 8, 8]} />
            <meshBasicMaterial color="#c8c2cc" transparent opacity={0.32} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function CrumbBurst({ active }: { active: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const particles = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const angle = WEDGE_MID + ((i % 7) - 3) * 0.14;
        const speed = 0.45 + (i % 5) * 0.16;
        return {
          id: i,
          vx: Math.cos(angle) * speed,
          vz: -Math.sin(angle) * speed,
          vy: 0.45 + (i % 4) * 0.2,
          size: 0.022 + (i % 3) * 0.012,
          color: i % 3 === 0 ? "#C9A878" : i % 3 === 1 ? "#3a1b10" : "#5e3420",
        };
      }),
    []
  );

  const timeRef = useRef(0);

  useFrame((_, delta) => {
    if (!active || !groupRef.current) return;
    timeRef.current = Math.min(timeRef.current + delta, 1.8);
    const t = timeRef.current;

    groupRef.current.children.forEach((child, idx) => {
      const p = particles[idx];
      if (!p) return;
      child.position.set(
        0.75 + p.vx * t,
        0.95 + p.vy * t - 1.45 * t * t,
        -0.2 + p.vz * t
      );
      child.scale.setScalar(Math.max(0.001, 1 - t / 1.8));
    });
  });

  if (!active) return null;

  return (
    <group ref={groupRef}>
      {particles.map((p) => (
        <mesh key={p.id} position={[0.75, 0.95, -0.2]}>
          <dodecahedronGeometry args={[p.size, 0]} />
          <meshStandardMaterial
            color={p.color}
            roughness={0.55}
            metalness={p.color === "#C9A878" ? 0.75 : 0.05}
          />
        </mesh>
      ))}
    </group>
  );
}

function CakeAndKnife({
  isCut,
  knifePicked,
  candlesLit,
  onPickKnife,
  onCutProgress,
  onCutComplete,
}: CakeSceneProps) {
  const { camera } = useThree();
  const rootGroupRef = useRef<THREE.Group>(null);
  const sliceGroupRef = useRef<THREE.Group>(null);
  const knifeGroupRef = useRef<THREE.Group>(null);

  const isDraggingRef = useRef(false);
  const [isDraggingState, setIsDraggingState] = useState(false);
  const dragStartYRef = useRef(0);
  const hasCompletedRef = useRef(false);

  const KNIFE_REST_POS: [number, number, number] = [2.42, -0.34, 0.55];
  const KNIFE_SLICE_TOP_POS: [number, number, number] = [1.05, 1.98, -0.32];
  // Fixed stable orientation aligned with the cake cutting seam (never mutated during drag)
  const KNIFE_FIXED_ROTATION: [number, number, number] = [0, WEDGE_MID, 0];

  const spongeTex = useMemo(() => createChocolateSpongeTexture(), []);
  const bladeGeo = useMemo(() => createKnifeBladeGeometry(), []);

  useEffect(() => {
    return () => {
      spongeTex?.dispose();
      bladeGeo.dispose();
    };
  }, [spongeTex, bladeGeo]);

  useEffect(() => {
    if (!isCut) return;
    if (prefersReducedMotion()) {
      camera.position.set(0.6, 2.35, 4.9);
      return;
    }
    gsap.to(camera.position, {
      x: 0.75,
      y: 2.35,
      z: 4.85,
      duration: 1.5,
      ease: "power3.out",
    });
  }, [isCut, camera]);

  useEffect(() => {
    if (!isCut || !sliceGroupRef.current) return;
    const dist = 0.85;
    const targetX = Math.cos(WEDGE_MID) * dist;
    const targetZ = -Math.sin(WEDGE_MID) * dist;

    if (prefersReducedMotion()) {
      sliceGroupRef.current.position.set(targetX, -0.02, targetZ);
      return;
    }

    gsap.to(sliceGroupRef.current.position, {
      x: targetX,
      y: -0.02,
      z: targetZ,
      duration: 1.15,
      ease: "power3.out",
    });
    gsap.to(sliceGroupRef.current.rotation, {
      y: -0.06,
      duration: 1.15,
      ease: "power3.out",
    });
  }, [isCut]);

  // Smoothly lift knife from holder to slicing start position (position-only, fixed orientation)
  useEffect(() => {
    if (!knifePicked || isCut || !knifeGroupRef.current) return;
    gsap.to(knifeGroupRef.current.position, {
      x: KNIFE_SLICE_TOP_POS[0],
      y: KNIFE_SLICE_TOP_POS[1],
      z: KNIFE_SLICE_TOP_POS[2],
      duration: 0.55,
      ease: "power3.out",
    });
  }, [knifePicked, isCut]);

  // Smoothly return knife back into its holder cradle after cut completes
  useEffect(() => {
    if (!isCut || !knifeGroupRef.current) return;
    gsap.to(knifeGroupRef.current.position, {
      x: KNIFE_REST_POS[0],
      y: KNIFE_REST_POS[1],
      z: KNIFE_REST_POS[2],
      duration: 0.9,
      delay: 0.35,
      ease: "power3.inOut",
    });
  }, [isCut]);

  useFrame((_, delta) => {
    if (!rootGroupRef.current || isCut || knifePicked) return;
    if (!prefersReducedMotion()) {
      rootGroupRef.current.rotation.y += delta * 0.08;
    }
  });

  const handleKnifePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (isCut) return;
    if (!knifePicked) {
      onPickKnife();
    }
    isDraggingRef.current = true;
    setIsDraggingState(true);
    dragStartYRef.current = e.clientY;
  };

  const handleGlobalPointerMove = useCallback(
    (e: PointerEvent) => {
      if (!isDraggingRef.current || isCut || hasCompletedRef.current) return;
      const deltaY = e.clientY - dragStartYRef.current;
      const progress = Math.max(0, Math.min(1, deltaY / 115));
      onCutProgress(progress);

      // Move knife strictly along vertical cutting path (position only, orientation locked)
      if (knifeGroupRef.current) {
        knifeGroupRef.current.position.set(
          KNIFE_SLICE_TOP_POS[0],
          KNIFE_SLICE_TOP_POS[1] - progress * 1.9,
          KNIFE_SLICE_TOP_POS[2]
        );
      }

      if (progress >= 0.72) {
        hasCompletedRef.current = true;
        isDraggingRef.current = false;
        setIsDraggingState(false);
        onCutComplete();
      }
    },
    [isCut, onCutComplete, onCutProgress]
  );

  const handleGlobalPointerUp = useCallback(() => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDraggingState(false);
    if (!hasCompletedRef.current && knifeGroupRef.current && knifePicked) {
      gsap.to(knifeGroupRef.current.position, {
        x: KNIFE_SLICE_TOP_POS[0],
        y: KNIFE_SLICE_TOP_POS[1],
        z: KNIFE_SLICE_TOP_POS[2],
        duration: 0.35,
        ease: "power2.out",
      });
      onCutProgress(0);
    }
  }, [knifePicked, onCutProgress]);

  useEffect(() => {
    window.addEventListener("pointermove", handleGlobalPointerMove);
    window.addEventListener("pointerup", handleGlobalPointerUp);
    return () => {
      window.removeEventListener("pointermove", handleGlobalPointerMove);
      window.removeEventListener("pointerup", handleGlobalPointerUp);
    };
  }, [handleGlobalPointerMove, handleGlobalPointerUp]);

  const candlePositions: [number, number, number][] = [
    [-0.28, 1.99, -0.22],
    [0.02, 1.99, -0.35],
    [0.3, 1.99, -0.16],
    [-0.32, 1.99, 0.14],
    [-0.06, 1.99, 0.33],
    [0.24, 1.99, 0.24],
  ];

  return (
    <group>
      <group ref={rootGroupRef} position={[0, -0.62, 0]} rotation={[0, -0.85, 0]}>
        {/* Sophisticated Dark-Gold Patisserie Cake Board & Pedestal Stand */}
        <mesh position={[0, 0.06, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[1.82, 1.9, 0.14, 56]} />
          <meshPhysicalMaterial
            color="#171210"
            roughness={0.28}
            metalness={0.38}
            clearcoat={0.6}
          />
        </mesh>
        <mesh position={[0, 0.135, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.82, 0.024, 12, 56]} />
          <meshStandardMaterial
            color="#C9A878"
            metalness={0.92}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, -0.32, 0]} castShadow>
          <cylinderGeometry args={[0.36, 0.62, 0.68, 36]} />
          <meshStandardMaterial
            color="#C9A878"
            metalness={0.88}
            roughness={0.24}
          />
        </mesh>

        {/* MAIN BELGIAN CHOCOLATE CAKE TIERS */}
        <group>
          {TIERS.map((tier, idx) => (
            <BelgianChocolateTier
              key={idx}
              spec={tier}
              startAngle={WEDGE_ANGLE}
              endAngle={Math.PI * 2}
              spongeTex={spongeTex}
            />
          ))}

          {/* Champagne-Gold Seam Accents */}
          <mesh position={[0, 0.875, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry
              args={[1.09, 0.016, 12, 48, Math.PI * 2 - WEDGE_ANGLE]}
            />
            <meshStandardMaterial color="#C9A878" metalness={0.9} roughness={0.22} />
          </mesh>
          <mesh position={[0, 1.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry
              args={[0.73, 0.014, 12, 48, Math.PI * 2 - WEDGE_ANGLE]}
            />
            <meshStandardMaterial color="#C9A878" metalness={0.9} roughness={0.22} />
          </mesh>

          <PatisserieGarnish />
        </group>

        {/* REMOVABLE 3D BELGIAN CHOCOLATE SLICE WEDGE */}
        <group ref={sliceGroupRef}>
          {TIERS.map((tier, idx) => (
            <BelgianChocolateTier
              key={idx}
              spec={tier}
              startAngle={0}
              endAngle={WEDGE_ANGLE}
              spongeTex={spongeTex}
            />
          ))}
        </group>

        {/* GLOWING IVORY CANDLES */}
        {candlePositions.map((pos, idx) => (
          <Candle
            key={idx}
            position={pos}
            isLit={candlesLit[idx] ?? false}
            isCut={isCut}
            phase={idx * 1.4}
          />
        ))}

        {/* CHOCOLATE CRUMB BURST */}
        <CrumbBurst active={isCut} />
      </group>

      {/* SEPARATE BLACK-MARBLE & CHAMPAGNE-GOLD KNIFE STAND */}
      <group
        position={[KNIFE_REST_POS[0] + 0.15, -0.62, KNIFE_REST_POS[2]]}
        rotation={KNIFE_FIXED_ROTATION}
      >
        {/* Black Marble Base Plinth */}
        <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.38, 0.1, 0.44]} />
          <meshPhysicalMaterial
            color="#121414"
            roughness={0.22}
            metalness={0.35}
            clearcoat={0.65}
          />
        </mesh>
        {/* Champagne-Gold Base Trim */}
        <mesh position={[0, 0.015, 0]}>
          <boxGeometry args={[1.42, 0.03, 0.48]} />
          <meshStandardMaterial color="#C9A878" metalness={0.9} roughness={0.22} />
        </mesh>

        {/* Front & Rear Gold Resting Cradles with Slots */}
        {[-0.4, 0.45].map((xPos, idx) => (
          <group key={idx} position={[xPos, 0.16, 0]}>
            <mesh position={[0, 0, 0]} castShadow>
              <cylinderGeometry args={[0.035, 0.045, 0.14, 14]} />
              <meshStandardMaterial color="#C9A878" metalness={0.9} roughness={0.22} />
            </mesh>
            {/* Cradle U-Forks */}
            <mesh position={[0, 0.085, -0.05]}>
              <boxGeometry args={[0.04, 0.09, 0.025]} />
              <meshStandardMaterial color="#C9A878" metalness={0.9} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.085, 0.05]}>
              <boxGeometry args={[0.04, 0.09, 0.025]} />
              <meshStandardMaterial color="#C9A878" metalness={0.9} roughness={0.22} />
            </mesh>
          </group>
        ))}
      </group>

      {/* SCULPTED 3D CAKE KNIFE (Fixed Orientation, Position-Only Dragging) */}
      <group
        ref={knifeGroupRef}
        position={KNIFE_REST_POS}
        rotation={KNIFE_FIXED_ROTATION}
        onPointerDown={handleKnifePointerDown}
      >
        <mesh visible={false}>
          <boxGeometry args={[2.6, 0.6, 0.7]} />
          <meshBasicMaterial />
        </mesh>
        <mesh geometry={bladeGeo} position={[-0.35, 0.02, 0]} castShadow>
          <meshStandardMaterial
            color="#ebe7e0"
            metalness={0.94}
            roughness={0.14}
          />
        </mesh>
        <mesh
          position={[0.42, 0.02, 0]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.045, 0.05, 0.09, 18]} />
          <meshStandardMaterial
            color="#C9A878"
            metalness={0.92}
            roughness={0.2}
          />
        </mesh>
        <mesh
          position={[0.78, 0.02, 0]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.048, 0.06, 0.66, 20]} />
          <meshPhysicalMaterial
            color="#170f14"
            roughness={0.3}
            clearcoat={0.5}
          />
        </mesh>
        <mesh position={[1.11, 0.02, 0]}>
          <sphereGeometry args={[0.048, 16, 16]} />
          <meshStandardMaterial color="#C9A878" metalness={0.9} roughness={0.22} />
        </mesh>
      </group>

      <Sparkles
        count={isCut ? 80 : 20}
        scale={isCut ? 6.5 : 4.5}
        size={isCut ? 3.0 : 1.3}
        speed={isCut ? 0.6 : 0.22}
        color="#C9A878"
      />

      <ContactShadows
        position={[0, -1.2, 0]}
        opacity={0.74}
        scale={10}
        blur={2.4}
        far={4}
      />

      <OrbitControls
        enabled={!isDraggingState && (!knifePicked || isCut)}
        enableZoom={false}
        enablePan={false}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 2.2}
      />
    </group>
  );
}

class CakeErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function BirthdayCakeScene(props: CakeSceneProps) {
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) setWebglReady(false);
    } catch {
      setWebglReady(false);
    }
  }, []);

  const fallback = (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-3xl border border-[#C9A878]/20 bg-[#091510]/85 p-8 text-center">
      <p className="font-editorial text-2xl italic text-[#C9A878]">
        3D Canvas Unavailable
      </p>
      <p className="mt-2 max-w-sm text-xs text-[#85818A]">
        Your browser does not support WebGL, but your celebration is still ready.
      </p>
      {!props.isCut && (
        <button
          type="button"
          onClick={props.onCutComplete}
          className="mt-6 rounded-full bg-[#C9A878] px-6 py-2.5 text-xs font-semibold tracking-[0.18em] uppercase text-[#09090D]"
        >
          Cut Your Birthday Cake
        </button>
      )}
    </div>
  );

  if (!webglReady) return fallback;

  return (
    <CakeErrorBoundary fallback={fallback}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0.6, 2.55, 6.2], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
        className="h-full w-full touch-none"
      >
        <ambientLight intensity={0.48} color="#10251F" />
        <spotLight
          position={[4.2, 7.2, 5.2]}
          angle={0.44}
          penumbra={0.68}
          intensity={165}
          color="#fff1d8"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <pointLight position={[-4.2, 2.2, -2.5]} intensity={16} color="#245947" />
        <pointLight position={[0, 1.4, 4.6]} intensity={12} color="#f5dfc0" />
        <Environment resolution={256}>
          <Lightformer
            form="rect"
            intensity={2.2}
            color="#ffe5bc"
            position={[0, 6, -2]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[10, 8, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.4}
            color="#c9a878"
            position={[-5, 3, 2]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[6, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.4}
            color="#fff1d8"
            position={[5, 3, 2]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[6, 4, 1]}
          />
        </Environment>
        <CakeAndKnife {...props} />
      </Canvas>
    </CakeErrorBoundary>
  );
}
