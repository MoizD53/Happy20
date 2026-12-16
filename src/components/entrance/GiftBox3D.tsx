"use client";

import {
  Component,
  ReactNode,
  Suspense,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  forwardRef,
  useState,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshReflectorMaterial,
} from "@react-three/drei";
import * as THREE from "three";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

function createSatinWeaveTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#e6cca0";
  ctx.fillRect(0, 0, 256, 256);

  // Subtle silky satin weave lines
  for (let y = 0; y < 256; y += 2) {
    ctx.fillStyle =
      y % 4 === 0 ? "rgba(255, 248, 232, 0.14)" : "rgba(180, 142, 90, 0.08)";
    ctx.fillRect(0, y, 256, 1);
  }
  for (let x = 0; x < 256; x += 6) {
    ctx.fillStyle = "rgba(255, 245, 224, 0.05)";
    ctx.fillRect(x, 0, 1, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createEngravedLockTextures(): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} | null {
  if (typeof document === "undefined") return null;

  const size = 512;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");

  if (!cCtx || !bCtx) return null;

  // Brushed champagne-gold radial base
  const grad = cCtx.createRadialGradient(
    size * 0.42,
    size * 0.36,
    20,
    size / 2,
    size / 2,
    size * 0.55
  );
  grad.addColorStop(0, "#ebd3a7");
  grad.addColorStop(0.55, "#c9a878");
  grad.addColorStop(1, "#8f6f41");
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, size, size);

  // Neutral bump base
  bCtx.fillStyle = "#ffffff";
  bCtx.fillRect(0, 0, size, size);

  // Fine engraved inner circular border
  cCtx.strokeStyle = "rgba(72, 48, 20, 0.68)";
  cCtx.lineWidth = 4;
  cCtx.beginPath();
  cCtx.arc(size / 2, size / 2, size * 0.445, 0, Math.PI * 2);
  cCtx.stroke();

  bCtx.strokeStyle = "#303030";
  bCtx.lineWidth = 5;
  bCtx.beginPath();
  bCtx.arc(size / 2, size / 2, size * 0.445, 0, Math.PI * 2);
  bCtx.stroke();

  // Engraved RUDRAA serif lettering (~78% of lock face width, bold for distance readability)
  const font = '800 88px Georgia, "Cormorant Garamond", serif';
  cCtx.font = font;
  cCtx.textAlign = "center";
  cCtx.textBaseline = "middle";

  const measured = cCtx.measureText("RUDRAA").width || 340;
  const targetWidth = size * 0.78;
  const scaleX = targetWidth / measured;

  cCtx.save();
  cCtx.translate(size / 2, size / 2);
  cCtx.scale(scaleX, 1.24);

  // Bright champagne-gold highlight on lower bevel edge
  cCtx.fillStyle = "rgba(255, 250, 234, 0.92)";
  cCtx.fillText("RUDRAA", 0, 4.5);

  // Crisp upper shadow lip
  cCtx.fillStyle = "rgba(20, 10, 2, 0.75)";
  cCtx.fillText("RUDRAA", 0, -2);

  // Deep high-contrast recessed antique bronze-espresso groove
  cCtx.fillStyle = "#1c1006";
  cCtx.fillText("RUDRAA", 0, 0);
  cCtx.restore();

  // Deep bump recess for physical 3D lighting
  bCtx.save();
  bCtx.font = font;
  bCtx.textAlign = "center";
  bCtx.textBaseline = "middle";
  bCtx.translate(size / 2, size / 2);
  bCtx.scale(scaleX, 1.24);
  bCtx.fillStyle = "#000000";
  bCtx.fillText("RUDRAA", 0, 0);
  bCtx.restore();

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);

  return { colorMap, bumpMap };
}

function createWideRibbonCurveGeometry(
  points: THREE.Vector3[],
  width: number,
  thickness: number,
  segments = 48
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const shape = new THREE.Shape();
  const hw = width / 2;
  const ht = thickness / 2;
  shape.moveTo(-ht, -hw);
  shape.lineTo(ht, -hw);
  shape.lineTo(ht, hw);
  shape.lineTo(-ht, hw);
  shape.closePath();

  return new THREE.ExtrudeGeometry(shape, {
    steps: segments,
    bevelEnabled: false,
    extrudePath: curve,
  });
}

function createCurlingRibbonGeometry(): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const y = -0.56 - t * 1.45;
    const spiral = t * Math.PI * 3.5;
    const radius = 0.02 + t * 0.018;
    pts.push(
      new THREE.Vector3(Math.cos(spiral) * radius, y, Math.sin(spiral) * radius)
    );
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.004, 6, false);
}

interface BalloonSpec {
  pos: [number, number, number];
  scale: number;
  tone: "champagne" | "gold" | "black" | "burgundy";
  phase: number;
}

const BALLOON_SPECS: BalloonSpec[] = [
  // Left framing & background cluster
  { pos: [-3.4, 1.55, -2.1], scale: 0.72, tone: "champagne", phase: 0.2 },
  { pos: [-2.65, 0.75, -3.2], scale: 0.62, tone: "black", phase: 1.4 },
  { pos: [-3.9, 0.2, -1.4], scale: 0.68, tone: "burgundy", phase: 2.3 },
  { pos: [-2.2, 2.05, -4.4], scale: 0.56, tone: "gold", phase: 3.1 },
  { pos: [-3.1, -0.35, -3.8], scale: 0.52, tone: "champagne", phase: 4.0 },
  // Right framing & background cluster
  { pos: [3.45, 1.45, -2.0], scale: 0.7, tone: "gold", phase: 0.9 },
  { pos: [2.65, 0.85, -3.4], scale: 0.6, tone: "burgundy", phase: 2.1 },
  { pos: [3.95, 0.15, -1.3], scale: 0.66, tone: "black", phase: 3.6 },
  { pos: [2.25, 2.1, -4.3], scale: 0.54, tone: "champagne", phase: 1.7 },
  { pos: [3.15, -0.3, -3.7], scale: 0.5, tone: "black", phase: 4.8 },
  // Deep background accents
  { pos: [-1.1, 2.35, -5.2], scale: 0.46, tone: "burgundy", phase: 2.8 },
  { pos: [1.15, 2.3, -5.0], scale: 0.48, tone: "gold", phase: 0.5 },
];

function LuxuryBalloons() {
  const groupRef = useRef<THREE.Group>(null);
  const balloonGeo = useMemo(() => new THREE.SphereGeometry(0.46, 36, 28), []);
  const ribbonGeo = useMemo(() => createCurlingRibbonGeometry(), []);

  useEffect(() => {
    return () => {
      balloonGeo.dispose();
      ribbonGeo.dispose();
    };
  }, [balloonGeo, ribbonGeo]);

  useFrame(({ clock }) => {
    if (!groupRef.current || prefersReducedMotion()) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      const spec = BALLOON_SPECS[idx];
      if (!spec) return;
      child.position.y = spec.pos[1] + Math.sin(t * 0.75 + spec.phase) * 0.07;
      child.rotation.z = Math.sin(t * 0.55 + spec.phase) * 0.035;
      child.rotation.x = Math.cos(t * 0.45 + spec.phase) * 0.025;
    });
  });

  const getMaterialProps = (tone: BalloonSpec["tone"]) => {
    switch (tone) {
      case "gold":
        return {
          color: "#c9a878",
          metalness: 0.85,
          roughness: 0.16,
          clearcoat: 0.95,
          clearcoatRoughness: 0.08,
        };
      case "champagne":
        return {
          color: "#e6cfa4",
          metalness: 0.62,
          roughness: 0.2,
          clearcoat: 0.92,
          clearcoatRoughness: 0.1,
        };
      case "burgundy":
        return {
          color: "#431827",
          metalness: 0.18,
          roughness: 0.2,
          clearcoat: 0.95,
          clearcoatRoughness: 0.09,
        };
      case "black":
      default:
        return {
          color: "#151318",
          metalness: 0.14,
          roughness: 0.34,
          clearcoat: 0.6,
          clearcoatRoughness: 0.2,
        };
    }
  };

  return (
    <group ref={groupRef}>
      {BALLOON_SPECS.map((spec, idx) => (
        <group key={idx} position={spec.pos} scale={spec.scale}>
          {/* Classic Rounded-Oval Inflated Balloon Body */}
          <mesh geometry={balloonGeo} scale={[1, 1.15, 1]} castShadow>
            <meshPhysicalMaterial {...getMaterialProps(spec.tone)} />
          </mesh>
          {/* Small Tapered Bottom Neck */}
          <mesh position={[0, -0.52, 0]}>
            <cylinderGeometry args={[0.055, 0.018, 0.075, 16]} />
            <meshPhysicalMaterial {...getMaterialProps(spec.tone)} />
          </mesh>
          {/* Tied Balloon Knot Lip */}
          <mesh position={[0, -0.56, 0]}>
            <sphereGeometry args={[0.024, 12, 12]} />
            <meshPhysicalMaterial {...getMaterialProps(spec.tone)} />
          </mesh>
          {/* Thin Hanging String */}
          <mesh geometry={ribbonGeo}>
            <meshStandardMaterial
              color="#C9A878"
              metalness={0.7}
              roughness={0.35}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export interface GiftBox3DHandle {
  triggerOpen: (onComplete: () => void) => void;
}

function LuxuryGiftMesh({
  innerRef,
  dragVelocityRef,
  isDraggingRef,
}: {
  innerRef: React.ForwardedRef<GiftBox3DHandle>;
  dragVelocityRef: React.MutableRefObject<{ vx: number; vy: number }>;
  isDraggingRef: React.MutableRefObject<boolean>;
}) {
  const { camera } = useThree();
  const boxGroupRef = useRef<THREE.Group>(null);
  const lidGroupRef = useRef<THREE.Group>(null);
  const ribbonGroupRef = useRef<THREE.Group>(null);
  const lockGroupRef = useRef<THREE.Group>(null);
  const innerLightRef = useRef<THREE.PointLight>(null);

  const isOpeningRef = useRef(false);

  const satinTexture = useMemo(() => createSatinWeaveTexture(), []);
  const lockTextures = useMemo(() => createEngravedLockTextures(), []);
  useEffect(() => {
    return () => {
      satinTexture?.dispose();
      lockTextures?.colorMap.dispose();
      lockTextures?.bumpMap.dispose();
    };
  }, [satinTexture, lockTextures]);

  const { leftLoopGeo, rightLoopGeo, leftTailGeo, rightTailGeo } = useMemo(() => {
    const makeLoop = (dir: number) =>
      createWideRibbonCurveGeometry(
        [
          new THREE.Vector3(0, 0.02, 0),
          new THREE.Vector3(dir * 0.22, 0.24, 0.08),
          new THREE.Vector3(dir * 0.56, 0.28, 0.02),
          new THREE.Vector3(dir * 0.62, 0.06, -0.05),
          new THREE.Vector3(dir * 0.3, -0.01, -0.06),
          new THREE.Vector3(0, 0.01, 0),
        ],
        0.26,
        0.016,
        44
      );

    const makeTail = (dir: number) =>
      createWideRibbonCurveGeometry(
        [
          new THREE.Vector3(0, 0.02, 0.02),
          new THREE.Vector3(dir * 0.16, -0.01, 0.22),
          new THREE.Vector3(dir * 0.34, -0.02, 0.48),
          new THREE.Vector3(dir * 0.46, -0.025, 0.72),
        ],
        0.22,
        0.014,
        28
      );

    return {
      leftLoopGeo: makeLoop(-1),
      rightLoopGeo: makeLoop(1),
      leftTailGeo: makeTail(-1),
      rightTailGeo: makeTail(1),
    };
  }, []);

  useEffect(() => {
    return () => {
      leftLoopGeo.dispose();
      rightLoopGeo.dispose();
      leftTailGeo.dispose();
      rightTailGeo.dispose();
    };
  }, [leftLoopGeo, rightLoopGeo, leftTailGeo, rightTailGeo]);

  const satinMatProps = {
    color: "#ead2a6",
    map: satinTexture ?? undefined,
    roughness: 0.34,
    metalness: 0.18,
    sheen: 1.0,
    sheenRoughness: 0.28,
    sheenColor: new THREE.Color("#fff5df"),
    clearcoat: 0.14,
    side: THREE.DoubleSide,
  } as const;

  useImperativeHandle(innerRef, () => ({
    triggerOpen(onComplete: () => void) {
      if (isOpeningRef.current) return;
      isOpeningRef.current = true;

      const box = boxGroupRef.current;
      const lid = lidGroupRef.current;
      const ribbon = ribbonGroupRef.current;
      const lock = lockGroupRef.current;
      const light = innerLightRef.current;

      if (!box || !lid || !ribbon || !lock || !light) {
        onComplete();
        return;
      }

      if (prefersReducedMotion()) {
        lid.rotation.x = -Math.PI * 0.65;
        light.intensity = 18;
        onComplete();
        return;
      }

      // Snap target Y rotation to nearest front-facing full turn
      const fullTurn = Math.PI * 2;
      const nearestFrontY = Math.round(box.rotation.y / fullTurn) * fullTurn;

      const tl = gsap.timeline({ onComplete });

      // 1. Smoothly transition from idle rotation to front-facing opening pose
      tl.to(box.rotation, {
        y: nearestFrontY - 0.18,
        x: 0.14,
        z: 0,
        duration: 0.75,
        ease: "power2.out",
      });
      tl.to(
        box.position,
        {
          y: 0,
          duration: 0.6,
          ease: "power2.out",
        },
        "<"
      );

      // 2. Lock clasp unlocks
      tl.to(lock.scale, {
        x: 1.32,
        y: 1.32,
        z: 1.32,
        duration: 0.3,
        ease: "power2.out",
      });
      tl.to(lock.position, {
        y: -0.45,
        duration: 0.4,
        ease: "power2.in",
      });
      tl.to(
        lock.scale,
        {
          x: 0.001,
          y: 0.001,
          z: 0.001,
          duration: 0.35,
        },
        "<"
      );

      // 3. Champagne-gold ribbon unties and falls
      tl.to(
        ribbon.position,
        {
          y: -1.4,
          duration: 0.65,
          ease: "power2.in",
        },
        "-=0.2"
      );
      tl.to(
        ribbon.scale,
        {
          x: 1.15,
          y: 0.01,
          z: 1.15,
          duration: 0.6,
          ease: "power2.in",
        },
        "<"
      );

      // 4. 3D Lid opens smoothly
      tl.to(
        lid.rotation,
        {
          x: -Math.PI * 0.68,
          duration: 1.15,
          ease: "power3.inOut",
        },
        "-=0.25"
      );

      // 5. Golden interior light emerges
      tl.to(
        light,
        {
          intensity: 28,
          duration: 0.95,
          ease: "power2.out",
        },
        "-=0.65"
      );

      // 6. Camera smoothly moves into the glowing box
      tl.to(
        camera.position,
        {
          x: 0,
          y: 1.15,
          z: 0.75,
          duration: 1.15,
          ease: "power3.in",
        },
        "-=0.25"
      );
      tl.to(
        camera.rotation,
        {
          x: -0.42,
          duration: 1.0,
          ease: "power2.in",
        },
        "<"
      );
    },
  }));

  useFrame(({ clock }, delta) => {
    if (isOpeningRef.current || !boxGroupRef.current) {
      return;
    }

    const box = boxGroupRef.current;
    const vel = dragVelocityRef.current;

    // Apply pointer/touch drag + momentum inertia
    box.rotation.y += vel.vy;
    box.rotation.x = THREE.MathUtils.clamp(box.rotation.x + vel.vx, -0.85, 0.95);

    if (!isDraggingRef.current) {
      // Smooth exponential damping for natural inertia
      vel.vx *= 0.92;
      vel.vy *= 0.92;

      if (!prefersReducedMotion()) {
        const t = clock.getElapsedTime();
        // Gentle idle float when settled
        box.position.y = Math.sin(t * 1.15) * 0.075;
        // Subtle slow cinematic drift once inertia settles
        if (Math.abs(vel.vy) < 0.0004 && Math.abs(vel.vx) < 0.0004) {
          box.rotation.y += delta * 0.12;
        }
      }
    }
  });

  return (
    <group ref={boxGroupRef} position={[0, 0, 0]} rotation={[0.14, -0.4, 0]}>
      {/* Box Base */}
      <mesh position={[0, -0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 1.48, 2.0]} />
        <meshPhysicalMaterial
          color="#170e14"
          roughness={0.32}
          metalness={0.18}
          clearcoat={0.5}
          clearcoatRoughness={0.25}
        />
      </mesh>

      {/* Gold Base Trim */}
      <mesh position={[0, -0.94, 0]}>
        <boxGeometry args={[2.05, 0.06, 2.05]} />
        <meshStandardMaterial
          color="#a88450"
          roughness={0.26}
          metalness={0.88}
        />
      </mesh>

      {/* Interior Golden Glow */}
      <pointLight
        ref={innerLightRef}
        position={[0, 0.45, 0]}
        color="#ffe8bc"
        intensity={0}
        distance={10}
        decay={1.4}
      />

      {/* Hinged 3D Lid */}
      <group ref={lidGroupRef} position={[0, 0.54, -1.04]}>
        <mesh position={[0, 0.12, 1.04]} castShadow receiveShadow>
          <boxGeometry args={[2.16, 0.32, 2.16]} />
          <meshPhysicalMaterial
            color="#20121b"
            roughness={0.3}
            metalness={0.2}
            clearcoat={0.55}
            clearcoatRoughness={0.22}
          />
        </mesh>
        <mesh position={[0, -0.03, 1.04]}>
          <boxGeometry args={[2.2, 0.045, 2.2]} />
          <meshStandardMaterial
            color="#C9A878"
            roughness={0.2}
            metalness={0.92}
          />
        </mesh>
      </group>

      {/* Champagne-Gold Satin Ribbon & Sculpted 3D Fabric Bow */}
      <group ref={ribbonGroupRef}>
        {/* Lid Top Crossed Satin Ribbons */}
        <mesh position={[0, 0.828, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.3, 0.018, 2.18]} />
          <meshPhysicalMaterial {...satinMatProps} />
        </mesh>
        <mesh position={[0, 0.832, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.18, 0.018, 0.3]} />
          <meshPhysicalMaterial {...satinMatProps} />
        </mesh>

        {/* Lid Rim Wraps (Front, Back, Left, Right) */}
        <mesh position={[0, 0.66, 1.086]} castShadow>
          <boxGeometry args={[0.3, 0.34, 0.018]} />
          <meshPhysicalMaterial {...satinMatProps} />
        </mesh>
        <mesh position={[0, 0.66, -1.086]} castShadow>
          <boxGeometry args={[0.3, 0.34, 0.018]} />
          <meshPhysicalMaterial {...satinMatProps} />
        </mesh>
        <mesh position={[1.086, 0.66, 0]} castShadow>
          <boxGeometry args={[0.018, 0.34, 0.3]} />
          <meshPhysicalMaterial {...satinMatProps} />
        </mesh>
        <mesh position={[-1.086, 0.66, 0]} castShadow>
          <boxGeometry args={[0.018, 0.34, 0.3]} />
          <meshPhysicalMaterial {...satinMatProps} />
        </mesh>

        {/* Base Side Wraps (Hugging all 4 faces cleanly) */}
        <mesh position={[0, -0.22, 1.008]} castShadow receiveShadow>
          <boxGeometry args={[0.3, 1.48, 0.018]} />
          <meshPhysicalMaterial {...satinMatProps} />
        </mesh>
        <mesh position={[0, -0.22, -1.008]} castShadow receiveShadow>
          <boxGeometry args={[0.3, 1.48, 0.018]} />
          <meshPhysicalMaterial {...satinMatProps} />
        </mesh>
        <mesh position={[1.008, -0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.018, 1.48, 0.3]} />
          <meshPhysicalMaterial {...satinMatProps} />
        </mesh>
        <mesh position={[-1.008, -0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.018, 1.48, 0.3]} />
          <meshPhysicalMaterial {...satinMatProps} />
        </mesh>

        {/* Sculpted 3D Satin Bow on Lid Top */}
        <group position={[0, 0.855, 0]}>
          {/* Center Wrapped Satin Knot */}
          <mesh
            position={[0, 0.06, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[0.85, 1, 1.15]}
            castShadow
          >
            <cylinderGeometry args={[0.095, 0.095, 0.22, 24]} />
            <meshPhysicalMaterial {...satinMatProps} />
          </mesh>

          {/* Left & Right Curved Ribbon Loops */}
          <mesh geometry={leftLoopGeo} castShadow receiveShadow>
            <meshPhysicalMaterial {...satinMatProps} />
          </mesh>
          <mesh geometry={rightLoopGeo} castShadow receiveShadow>
            <meshPhysicalMaterial {...satinMatProps} />
          </mesh>

          {/* Secondary Inner Folds */}
          <mesh
            geometry={leftLoopGeo}
            scale={[0.7, 0.78, 0.85]}
            rotation={[0.12, 0.28, 0]}
            castShadow
          >
            <meshPhysicalMaterial {...satinMatProps} />
          </mesh>
          <mesh
            geometry={rightLoopGeo}
            scale={[0.7, 0.78, 0.85]}
            rotation={[0.12, -0.28, 0]}
            castShadow
          >
            <meshPhysicalMaterial {...satinMatProps} />
          </mesh>

          {/* Flowing Satin Ribbon Tails */}
          <mesh geometry={leftTailGeo} castShadow receiveShadow>
            <meshPhysicalMaterial {...satinMatProps} />
          </mesh>
          <mesh geometry={rightTailGeo} castShadow receiveShadow>
            <meshPhysicalMaterial {...satinMatProps} />
          </mesh>
        </group>
      </group>

      {/* Golden Front Lock Clasp */}
      <group ref={lockGroupRef} position={[0, 0.24, 1.12]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.17, 0.17, 0.08, 36]} />
          <meshStandardMaterial color="#C9A878" roughness={0.22} metalness={0.9} />
        </mesh>
        {/* Engraved Circular Front Face */}
        <mesh position={[0, 0, 0.041]}>
          <circleGeometry args={[0.168, 36]} />
          <meshStandardMaterial
            map={lockTextures?.colorMap}
            bumpMap={lockTextures?.bumpMap}
            bumpScale={0.04}
            color="#f2ddb4"
            emissive="#3b2b14"
            emissiveIntensity={0.35}
            roughness={0.32}
            metalness={0.48}
          />
        </mesh>
        <mesh position={[0, 0.13, 0]}>
          <torusGeometry args={[0.1, 0.024, 12, 24, Math.PI]} />
          <meshStandardMaterial color="#e6cda2" roughness={0.18} metalness={0.94} />
        </mesh>
      </group>
    </group>
  );
}

class GiftBoxErrorBoundary extends Component<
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

function createDarkMarbleTextures(): {
  colorMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} | null {
  if (typeof document === "undefined") return null;

  const size = 1024;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d");

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d");

  if (!cCtx || !rCtx) return null;

  // Deep charcoal-black marble base with very subtle warm champagne-gold center reflection
  const baseGrad = cCtx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.02,
    size * 0.5,
    size * 0.5,
    size * 0.45
  );
  baseGrad.addColorStop(0, "#1d1719");
  baseGrad.addColorStop(0.28, "#130f14");
  baseGrad.addColorStop(0.65, "#0b080d");
  baseGrad.addColorStop(1, "#08060a");
  cCtx.fillStyle = baseGrad;
  cCtx.fillRect(0, 0, size, size);

  // Polished stone base roughness (low values = glossy)
  rCtx.fillStyle = "#363636";
  rCtx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random helper for organic stone clouding & veining
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Subtle dark mineral clouding
  for (let i = 0; i < 36; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rad = 80 + rand() * 190;
    const cloud = cCtx.createRadialGradient(cx, cy, 0, cx, cy, rad);
    cloud.addColorStop(0, "rgba(28, 20, 26, 0.22)");
    cloud.addColorStop(1, "rgba(10, 8, 12, 0)");
    cCtx.fillStyle = cloud;
    cCtx.fillRect(0, 0, size, size);
  }

  // Subtle natural champagne-gold & warm bronze marble veins
  const drawVein = (
    strokeStyle: string,
    lineWidth: number,
    roughStroke: string
  ) => {
    let x = rand() * size;
    let y = rand() * size;
    let angle = rand() * Math.PI * 2;
    const steps = 42;

    cCtx.beginPath();
    cCtx.moveTo(x, y);
    rCtx.beginPath();
    rCtx.moveTo(x, y);

    for (let s = 0; s < steps; s++) {
      angle += (rand() - 0.5) * 0.72;
      const stepLen = 18 + rand() * 24;
      x += Math.cos(angle) * stepLen;
      y += Math.sin(angle) * stepLen;
      cCtx.lineTo(x, y);
      rCtx.lineTo(x, y);
    }

    cCtx.strokeStyle = strokeStyle;
    cCtx.lineWidth = lineWidth;
    cCtx.lineCap = "round";
    cCtx.stroke();

    rCtx.strokeStyle = roughStroke;
    rCtx.lineWidth = lineWidth * 1.4;
    rCtx.lineCap = "round";
    rCtx.stroke();
  };

  for (let i = 0; i < 20; i++) {
    drawVein("rgba(201, 168, 120, 0.085)", 1.0 + rand() * 1.2, "#4e4e4e");
  }
  for (let i = 0; i < 16; i++) {
    drawVein("rgba(150, 108, 64, 0.07)", 0.8 + rand() * 1.0, "#484848");
  }
  for (let i = 0; i < 12; i++) {
    drawVein("rgba(229, 207, 164, 0.055)", 0.6 + rand() * 0.7, "#404040");
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 8;

  return { colorMap, roughnessMap };
}

function LuxuryMarbleFloor() {
  const textures = useMemo(() => createDarkMarbleTextures(), []);

  useEffect(() => {
    return () => {
      textures?.colorMap.dispose();
      textures?.roughnessMap.dispose();
    };
  }, [textures]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.09, 0]} receiveShadow>
      <planeGeometry args={[44, 44]} />
      <MeshReflectorMaterial
        blur={[280, 90]}
        resolution={512}
        mixBlur={0.9}
        mixStrength={22}
        roughness={0.22}
        metalness={0.32}
        mirror={0.42}
        depthScale={1}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color="#140f15"
        map={textures?.colorMap ?? null}
        roughnessMap={textures?.roughnessMap ?? null}
      />
    </mesh>
  );
}

export const GiftBox3D = forwardRef<GiftBox3DHandle>(function GiftBox3D(_, ref) {
  const [webglOk, setWebglOk] = useState(true);
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragVelocityRef = useRef<{ vx: number; vy: number }>({ vx: 0, vy: 0 });

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      if (!(c.getContext("webgl2") || c.getContext("webgl"))) {
        setWebglOk(false);
      }
    } catch {
      setWebglOk(false);
    }
  }, []);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };

      dragVelocityRef.current = {
        vy: dx * 0.0075,
        vx: dy * 0.0055,
      };
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    isDraggingRef.current = true;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    dragVelocityRef.current = { vx: 0, vy: 0 };
  };

  const fallback = (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-36 w-36 rounded-2xl border border-[#C9A878]/40 bg-[#1a0f16]" />
    </div>
  );

  if (!webglOk) return fallback;

  return (
    <GiftBoxErrorBoundary fallback={fallback}>
      <div
        onPointerDown={handlePointerDown}
        className="h-full w-full cursor-grab touch-none select-none active:cursor-grabbing"
      >
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 1.7, 5.4], fov: 38 }}
          gl={{ antialias: true, alpha: true }}
          className="h-full w-full"
        >
          <fog attach="fog" args={["#0d080c", 5.2, 13.0]} />
          <ambientLight intensity={0.28} color="#24131d" />
          {/* Overhead & Rear Champagne-Gold Rim Spotlight */}
          <spotLight
            position={[-1.4, 6.4, -3.6]}
            angle={0.42}
            penumbra={0.8}
            intensity={180}
            color="#f6dfb8"
            castShadow
          />
          {/* Controlled Key Spotlight for Satin Ribbon & Lock */}
          <spotLight
            position={[3.6, 5.4, 4.2]}
            angle={0.44}
            penumbra={0.75}
            intensity={125}
            color="#fff1d8"
            castShadow
          />
          {/* Subtle Midnight-Wine Architectural Fill */}
          <pointLight position={[-4.2, 2.0, -2.0]} intensity={10} color="#52263b" />
          <pointLight position={[0, 0.2, 3.8]} intensity={6} color="#C9A878" />
          {/* Self-contained Night Studio Environment (no external HDR fetch) */}
          <Environment resolution={256}>
            <Lightformer
              form="rect"
              intensity={2.4}
              color="#ffe5bc"
              position={[-1.5, 6, -3.5]}
              rotation={[Math.PI / 2.4, 0, 0]}
              scale={[8, 6, 1]}
            />
            <Lightformer
              form="rect"
              intensity={1.8}
              color="#fff1d8"
              position={[4, 5, 4]}
              rotation={[Math.PI / 3, -Math.PI / 4, 0]}
              scale={[6, 5, 1]}
            />
            <Lightformer
              form="rect"
              intensity={1.2}
              color="#52263b"
              position={[-5, 2, -2]}
              rotation={[0, Math.PI / 2, 0]}
              scale={[8, 4, 1]}
            />
            <Lightformer
              form="rect"
              intensity={1.4}
              color="#c9a878"
              position={[5, 2, 0]}
              rotation={[0, -Math.PI / 2, 0]}
              scale={[8, 4, 1]}
            />
          </Environment>
          <Suspense fallback={null}>
            <LuxuryBalloons />
            <LuxuryGiftMesh
              innerRef={ref}
              dragVelocityRef={dragVelocityRef}
              isDraggingRef={isDraggingRef}
            />
            {/* Polished Dark Marble Studio Floor & Warm Contact Glow */}
            <LuxuryMarbleFloor />
            <ContactShadows
              position={[0, -1.08, 0]}
              opacity={0.82}
              scale={6.5}
              blur={2.0}
              far={3.5}
            />
          </Suspense>
        </Canvas>
      </div>
    </GiftBoxErrorBoundary>
  );
});
