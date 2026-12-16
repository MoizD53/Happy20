"use client";

import {
  Component,
  ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  Sparkles,
  Stars,
} from "@react-three/drei";
import * as THREE from "three";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

interface FinalLetterSceneProps {
  startFlight: boolean;
  onDelivered: () => void;
}

/**
 * Smooth organic avian torso profile (breast -> belly -> tail base).
 */
function createAvianBodyGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = 22;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 = tail base, 1 = chest front
    const y = (t - 0.5) * 0.88;
    // Fuller chest around t=0.68, tapering smoothly to tail
    const r = Math.sin(Math.pow(t, 0.72) * Math.PI) * 0.22;
    pts.push(new THREE.Vector2(Math.max(0.004, r), y));
  }
  const geo = new THREE.LatheGeometry(pts, 28);
  geo.rotateX(Math.PI / 2); // Align along +Z (forward)
  return geo;
}

/**
 * Individual sculpted feather vane geometry (beveled, tapered, rounded tip).
 */
function createFeatherGeometry(
  length: number,
  width: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(width * 0.65, length * 0.35, width * 0.42, length * 0.85);
  shape.quadraticCurveTo(0, length * 1.04, -width * 0.42, length * 0.85);
  shape.quadraticCurveTo(-width * 0.65, length * 0.35, 0, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.009,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 1,
  });
  geo.rotateX(-Math.PI / 2); // Lay flat in XZ, extending along -Z or +Z
  return geo;
}

function createWalnutTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#291710";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 95; i++) {
    const y = (i / 95) * 512;
    ctx.strokeStyle =
      i % 3 === 0 ? "rgba(18, 9, 5, 0.42)" : "rgba(68, 38, 24, 0.25)";
    ctx.lineWidth = 1.5 + (i % 4);
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) {
      ctx.lineTo(x, y + Math.sin(x * 0.02 + i) * 4.5);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function DeskCandle() {
  const flameRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (flameRef.current) {
      flameRef.current.scale.y = 1 + Math.sin(t * 10) * 0.12;
    }
    if (lightRef.current) {
      lightRef.current.intensity = 3.2 + Math.sin(t * 12) * 0.28;
    }
  });

  return (
    <group position={[-1.32, 0.08, -0.52]}>
      {/* Saucer Brass Holder */}
      <mesh position={[0, 0.02, 0]} castShadow>
        <cylinderGeometry args={[0.19, 0.22, 0.04, 28]} />
        <meshStandardMaterial color="#C9A878" metalness={0.9} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.12, 0.05, 24]} />
        <meshStandardMaterial color="#C9A878" metalness={0.9} roughness={0.22} />
      </mesh>
      {/* Ivory Wax Pillar */}
      <mesh position={[0, 0.26, 0]} castShadow>
        <cylinderGeometry args={[0.068, 0.074, 0.36, 20]} />
        <meshStandardMaterial color="#efe3cf" roughness={0.48} />
      </mesh>
      {/* Flame */}
      <mesh ref={flameRef} position={[0, 0.49, 0]}>
        <coneGeometry args={[0.028, 0.105, 14]} />
        <meshBasicMaterial color="#ffd98e" />
      </mesh>
      <pointLight
        ref={lightRef}
        position={[0, 0.56, 0]}
        color="#ffbe6b"
        intensity={3.2}
        distance={7}
        decay={1.8}
      />
    </group>
  );
}

function AntiqueWritingDesk({
  walnutTex,
}: {
  walnutTex: THREE.CanvasTexture | null;
}) {
  return (
    <group position={[0, -0.05, 0]}>
      {/* Molded Walnut Desktop */}
      <mesh position={[0, 0, 0]} receiveShadow castShadow>
        <boxGeometry args={[3.6, 0.12, 2.3]} />
        <meshPhysicalMaterial
          map={walnutTex ?? undefined}
          color="#3a2117"
          roughness={0.42}
          clearcoat={0.35}
          clearcoatRoughness={0.3}
        />
      </mesh>
      {/* Subtle Brass Edge Inlay */}
      <mesh position={[0, 0.045, 0]}>
        <boxGeometry args={[3.64, 0.025, 2.34]} />
        <meshStandardMaterial color="#C9A878" metalness={0.86} roughness={0.26} />
      </mesh>

      {/* Desk Apron & Drawer Fronts */}
      <mesh position={[0, -0.18, 0]} castShadow>
        <boxGeometry args={[3.3, 0.24, 2.02]} />
        <meshStandardMaterial
          map={walnutTex ?? undefined}
          color="#2b1710"
          roughness={0.55}
        />
      </mesh>
      {/* Brass Drawer Pulls */}
      {[-0.85, 0.85].map((x, i) => (
        <mesh key={i} position={[x, -0.18, 1.02]}>
          <sphereGeometry args={[0.032, 12, 12]} />
          <meshStandardMaterial color="#C9A878" metalness={0.9} roughness={0.22} />
        </mesh>
      ))}

      {/* Four Tapered Walnut Legs */}
      {[
        [-1.52, -0.75, -0.9],
        [1.52, -0.75, -0.9],
        [-1.52, -0.75, 0.9],
        [1.52, -0.75, 0.9],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos as [number, number, number]} castShadow>
          <cylinderGeometry args={[0.065, 0.042, 1.0, 14]} />
          <meshStandardMaterial color="#24130d" roughness={0.55} />
        </mesh>
      ))}

      {/* Dark Leather Blotter Pad in Center */}
      <mesh position={[0, 0.066, 0.12]} receiveShadow>
        <boxGeometry args={[1.65, 0.012, 1.12]} />
        <meshStandardMaterial color="#181113" roughness={0.68} />
      </mesh>

      {/* Brass Pen Stand & Vertically Upright Luxury Fountain Pen */}
      <group position={[1.28, 0.06, -0.45]}>
        {/* Stepped Brass Stand Base */}
        <mesh position={[0, 0.015, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.13, 0.03, 24]} />
          <meshStandardMaterial color="#C9A878" metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.04, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.09, 0.025, 24]} />
          <meshStandardMaterial color="#181214" roughness={0.35} />
        </mesh>
        {/* Upright Brass Pen Socket */}
        <mesh position={[0, 0.095, 0]} castShadow>
          <cylinderGeometry args={[0.028, 0.036, 0.1, 18]} />
          <meshStandardMaterial color="#C9A878" metalness={0.92} roughness={0.2} />
        </mesh>

        {/* Vertically Upright Obsidian & Gold Fountain Pen */}
        <group position={[0, 0.11, 0]} rotation={[0.03, 0, -0.02]}>
          {/* Gold Nib (Seated inside socket) */}
          <mesh position={[0, 0.02, 0]}>
            <coneGeometry args={[0.014, 0.05, 12]} />
            <meshStandardMaterial color="#e6cda2" metalness={0.94} roughness={0.16} />
          </mesh>
          {/* Grip Section */}
          <mesh position={[0, 0.075, 0]} castShadow>
            <cylinderGeometry args={[0.018, 0.014, 0.07, 16]} />
            <meshStandardMaterial color="#C9A878" metalness={0.9} roughness={0.22} />
          </mesh>
          {/* Obsidian Lacquer Barrel */}
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.021, 0.018, 0.23, 20]} />
            <meshPhysicalMaterial
              color="#140e12"
              roughness={0.2}
              clearcoat={0.85}
            />
          </mesh>
          {/* Gold Center Band */}
          <mesh position={[0, 0.19, 0]}>
            <cylinderGeometry args={[0.0225, 0.0225, 0.018, 20]} />
            <meshStandardMaterial color="#C9A878" metalness={0.92} roughness={0.2} />
          </mesh>
          {/* Gold Finial Top */}
          <mesh position={[0, 0.345, 0]} castShadow>
            <sphereGeometry args={[0.021, 14, 14]} />
            <meshStandardMaterial color="#C9A878" metalness={0.92} roughness={0.2} />
          </mesh>
        </group>
      </group>

      <DeskCandle />
    </group>
  );
}

function BirdFoot({
  position,
}: {
  position: [number, number, number];
}) {
  const footMat = (
    <meshStandardMaterial color="#c98e86" roughness={0.55} />
  );
  return (
    <group position={position}>
      {/* Tarsus */}
      <mesh position={[0, -0.07, 0]}>
        <cylinderGeometry args={[0.012, 0.01, 0.14, 8]} />
        {footMat}
      </mesh>
      {/* 3 Forward Toes + 1 Rear Toe */}
      {[-0.35, 0, 0.35].map((rotY, idx) => (
        <mesh
          key={idx}
          position={[Math.sin(rotY) * 0.03, -0.14, Math.cos(rotY) * 0.035]}
          rotation={[Math.PI / 2, 0, -rotY]}
        >
          <cylinderGeometry args={[0.006, 0.004, 0.075, 6]} />
          {footMat}
        </mesh>
      ))}
      <mesh position={[0, -0.14, -0.025]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.006, 0.004, 0.055, 6]} />
        {footMat}
      </mesh>
    </group>
  );
}

function CarrierPigeon({
  startFlight,
  onDelivered,
}: {
  startFlight: boolean;
  onDelivered: () => void;
}) {
  const { camera } = useThree();
  const pigeonRef = useRef<THREE.Group>(null);
  const leftInnerWingRef = useRef<THREE.Group>(null);
  const leftOuterWingRef = useRef<THREE.Group>(null);
  const rightInnerWingRef = useRef<THREE.Group>(null);
  const rightOuterWingRef = useRef<THREE.Group>(null);
  const legEnvelopeRef = useRef<THREE.Group>(null);
  const deskEnvelopeRef = useRef<THREE.Group>(null);

  const isFlappingRef = useRef(true);
  const hasPlayedRef = useRef(false);

  const bodyGeo = useMemo(() => createAvianBodyGeometry(), []);
  const primaryFeatherGeo = useMemo(() => createFeatherGeometry(0.46, 0.11), []);
  const secondaryFeatherGeo = useMemo(() => createFeatherGeometry(0.32, 0.1), []);
  const tailFeatherGeo = useMemo(() => createFeatherGeometry(0.42, 0.1), []);
  const walnutTex = useMemo(() => createWalnutTexture(), []);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      primaryFeatherGeo.dispose();
      secondaryFeatherGeo.dispose();
      tailFeatherGeo.dispose();
      walnutTex?.dispose();
    };
  }, [bodyGeo, primaryFeatherGeo, secondaryFeatherGeo, tailFeatherGeo, walnutTex]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (
      !leftInnerWingRef.current ||
      !rightInnerWingRef.current ||
      !leftOuterWingRef.current ||
      !rightOuterWingRef.current
    ) {
      return;
    }

    if (isFlappingRef.current) {
      // Symmetrical natural two-joint avian wingbeat
      const innerFlap = Math.sin(t * 13) * 0.58;
      const outerFlex = Math.sin(t * 13 - 0.6) * 0.42;
      leftInnerWingRef.current.rotation.z = innerFlap + 0.08;
      rightInnerWingRef.current.rotation.z = -innerFlap - 0.08;
      leftInnerWingRef.current.rotation.y +=
        (0 - leftInnerWingRef.current.rotation.y) * 0.15;
      rightInnerWingRef.current.rotation.y +=
        (0 - rightInnerWingRef.current.rotation.y) * 0.15;

      leftOuterWingRef.current.rotation.z = outerFlex;
      rightOuterWingRef.current.rotation.z = -outerFlex;
    } else {
      // Fold wings naturally against the sides of the body when perched
      leftInnerWingRef.current.rotation.z +=
        (-1.08 - leftInnerWingRef.current.rotation.z) * 0.12;
      rightInnerWingRef.current.rotation.z +=
        (1.08 - rightInnerWingRef.current.rotation.z) * 0.12;
      leftInnerWingRef.current.rotation.y +=
        (0.32 - leftInnerWingRef.current.rotation.y) * 0.12;
      rightInnerWingRef.current.rotation.y +=
        (-0.32 - rightInnerWingRef.current.rotation.y) * 0.12;

      leftOuterWingRef.current.rotation.z +=
        (-0.22 - leftOuterWingRef.current.rotation.z) * 0.12;
      rightOuterWingRef.current.rotation.z +=
        (0.22 - rightOuterWingRef.current.rotation.z) * 0.12;
    }
  });

  useEffect(() => {
    if (!startFlight || hasPlayedRef.current || !pigeonRef.current) return;
    hasPlayedRef.current = true;

    if (prefersReducedMotion()) {
      pigeonRef.current.visible = false;
      if (deskEnvelopeRef.current) deskEnvelopeRef.current.visible = true;
      camera.position.set(0, 1.55, 3.2);
      camera.lookAt(0, 0.15, 0);
      onDelivered();
      return;
    }

    const pigeon = pigeonRef.current;
    pigeon.visible = true;
    pigeon.position.set(-5.5, 4.8, -16);
    pigeon.rotation.set(0.12, 0.35, -0.15);
    if (legEnvelopeRef.current) legEnvelopeRef.current.visible = true;
    if (deskEnvelopeRef.current) deskEnvelopeRef.current.visible = false;
    isFlappingRef.current = true;

    const tl = gsap.timeline();

    // 1. Enter from afar and glide toward camera
    tl.to(pigeon.position, {
      x: 0.85,
      y: 2.05,
      z: -3.1,
      duration: 2.0,
      ease: "power2.out",
    });
    tl.to(
      pigeon.rotation,
      {
        y: -0.25,
        z: 0.12,
        duration: 1.8,
        ease: "power2.out",
      },
      "<"
    );
    tl.to(
      camera.position,
      {
        x: 0.25,
        y: 1.9,
        z: 4.1,
        duration: 2.0,
        ease: "power2.out",
      },
      "<"
    );

    // 2. Land steadily on its feet on the leather blotter
    tl.to(pigeon.position, {
      x: 0.05,
      y: 0.31,
      z: 0.08,
      duration: 1.35,
      ease: "power3.out",
    });
    tl.to(
      pigeon.rotation,
      {
        x: 0,
        y: 0.18,
        z: 0,
        duration: 1.1,
        ease: "power2.out",
      },
      "<"
    );

    // 3. Fold wings & release vintage envelope onto desk
    tl.add(() => {
      isFlappingRef.current = false;
    });
    tl.to({}, { duration: 0.55 });
    tl.add(() => {
      if (legEnvelopeRef.current) legEnvelopeRef.current.visible = false;
      if (deskEnvelopeRef.current) {
        deskEnvelopeRef.current.visible = true;
        gsap.from(deskEnvelopeRef.current.position, {
          y: 0.32,
          duration: 0.45,
          ease: "power2.out",
        });
      }
    });

    // 4. Lift off and fly away naturally
    tl.to({}, { duration: 0.35 });
    tl.add(() => {
      isFlappingRef.current = true;
    });
    tl.to(pigeon.rotation, {
      x: -0.25,
      y: 0.65,
      z: -0.2,
      duration: 0.6,
      ease: "power2.in",
    });
    tl.to(
      pigeon.position,
      {
        x: 5.5,
        y: 5.6,
        z: -14,
        duration: 1.9,
        ease: "power2.in",
      },
      "-=0.35"
    );

    // 5. Focus camera on delivered envelope
    tl.to(
      camera.position,
      {
        x: 0,
        y: 1.45,
        z: 2.85,
        duration: 1.2,
        ease: "power3.out",
        onComplete: () => {
          pigeon.visible = false;
          onDelivered();
        },
      },
      "-=1.1"
    );

    return () => {
      tl.kill();
    };
  }, [startFlight, camera, onDelivered]);

  const whitePlumage = (
    <meshPhysicalMaterial
      color="#f7f5f0"
      roughness={0.62}
      sheen={0.75}
      sheenRoughness={0.45}
      sheenColor="#fff7e6"
    />
  );

  const pearlPlumage = (
    <meshPhysicalMaterial
      color="#eae5dc"
      roughness={0.65}
      sheen={0.65}
      sheenRoughness={0.5}
      sheenColor="#fff5e0"
    />
  );

  return (
    <group>
      <AntiqueWritingDesk walnutTex={walnutTex} />

      {/* Delivered Vintage Envelope on Blotter */}
      <group ref={deskEnvelopeRef} position={[0, 0.035, 0.15]} visible={false}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.03, 0.62]} />
          <meshStandardMaterial color="#eadbc2" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.025, 0.04]}>
          <cylinderGeometry args={[0.075, 0.08, 0.018, 20]} />
          <meshStandardMaterial color="#8b1e24" roughness={0.35} />
        </mesh>
      </group>

      {/* Anatomically Sculpted 3D White Carrier Pigeon */}
      <group ref={pigeonRef} visible={false}>
        {/* Organic Avian Torso */}
        <mesh geometry={bodyGeo} castShadow>
          {whitePlumage}
        </mesh>

        {/* Sculpted Neck */}
        <mesh position={[0, 0.16, 0.3]} rotation={[0.45, 0, 0]} castShadow>
          <cylinderGeometry args={[0.082, 0.135, 0.24, 20]} />
          {whitePlumage}
        </mesh>

        {/* Defined Head */}
        <mesh position={[0, 0.29, 0.38]} scale={[0.95, 0.92, 1.15]} castShadow>
          <sphereGeometry args={[0.095, 20, 18]} />
          {whitePlumage}
        </mesh>

        {/* Cere & Tapered Beak */}
        <mesh position={[0, 0.285, 0.47]} scale={[1.1, 0.75, 0.9]}>
          <sphereGeometry args={[0.026, 12, 12]} />
          <meshStandardMaterial color="#e8dfd6" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.275, 0.525]} rotation={[Math.PI / 2 + 0.12, 0, 0]}>
          <coneGeometry args={[0.022, 0.1, 12]} />
          <meshStandardMaterial color="#b5a290" roughness={0.4} />
        </mesh>

        {/* Reflective Glossy Eyes */}
        {[-0.075, 0.075].map((x, i) => (
          <mesh key={i} position={[x, 0.305, 0.42]}>
            <sphereGeometry args={[0.019, 12, 12]} />
            <meshPhysicalMaterial
              color="#140e0c"
              roughness={0.08}
              clearcoat={1.0}
            />
          </mesh>
        ))}

        {/* Layered Tail Fan (7 overlapping individual feathers) */}
        <group position={[0, 0.01, -0.36]}>
          {[-0.42, -0.28, -0.14, 0, 0.14, 0.28, 0.42].map((rotY, idx) => (
            <mesh
              key={idx}
              geometry={tailFeatherGeo}
              rotation={[0.08, Math.PI + rotY, 0]}
              position={[0, idx % 2 === 0 ? 0.006 : 0, 0]}
              castShadow
            >
              {idx % 2 === 0 ? whitePlumage : pearlPlumage}
            </mesh>
          ))}
        </group>

        {/* LEFT ARTICULATED WING (Shoulder Covert + Inner Secondaries + Outer Primaries) */}
        <group ref={leftInnerWingRef} position={[-0.13, 0.08, 0.1]}>
          {/* Shoulder Covert Joint */}
          <mesh position={[-0.08, 0.01, -0.02]} scale={[0.14, 0.055, 0.15]} castShadow>
            <sphereGeometry args={[1, 14, 12]} />
            {whitePlumage}
          </mesh>
          {/* Secondary Flight Feathers */}
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh
              key={i}
              geometry={secondaryFeatherGeo}
              position={[-0.07 - i * 0.05, 0.004 * i, -i * 0.025]}
              rotation={[0, -Math.PI / 2 - 0.18 - i * 0.1, 0]}
              castShadow
            >
              {whitePlumage}
            </mesh>
          ))}
          {/* Outer Wing Joint + Primary Flight Feathers */}
          <group ref={leftOuterWingRef} position={[-0.28, 0, -0.05]}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <mesh
                key={i}
                geometry={primaryFeatherGeo}
                position={[-i * 0.045, 0.004 * i, -i * 0.026]}
                rotation={[0, -Math.PI / 2 - 0.34 - i * 0.09, 0]}
                castShadow
              >
                {i > 3 ? pearlPlumage : whitePlumage}
              </mesh>
            ))}
          </group>
        </group>

        {/* RIGHT ARTICULATED WING (Shoulder Covert + Inner Secondaries + Outer Primaries) */}
        <group ref={rightInnerWingRef} position={[0.13, 0.08, 0.1]}>
          {/* Shoulder Covert Joint */}
          <mesh position={[0.08, 0.01, -0.02]} scale={[0.14, 0.055, 0.15]} castShadow>
            <sphereGeometry args={[1, 14, 12]} />
            {whitePlumage}
          </mesh>
          {/* Secondary Flight Feathers */}
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh
              key={i}
              geometry={secondaryFeatherGeo}
              position={[0.07 + i * 0.05, 0.004 * i, -i * 0.025]}
              rotation={[0, Math.PI / 2 + 0.18 + i * 0.1, 0]}
              castShadow
            >
              {whitePlumage}
            </mesh>
          ))}
          {/* Outer Wing Joint + Primary Flight Feathers */}
          <group ref={rightOuterWingRef} position={[0.28, 0, -0.05]}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <mesh
                key={i}
                geometry={primaryFeatherGeo}
                position={[i * 0.045, 0.004 * i, -i * 0.026]}
                rotation={[0, Math.PI / 2 + 0.34 + i * 0.09, 0]}
                castShadow
              >
                {i > 3 ? pearlPlumage : whitePlumage}
              </mesh>
            ))}
          </group>
        </group>

        {/* Two Modelled Feet */}
        <BirdFoot position={[-0.065, -0.15, 0.02]} />
        <BirdFoot position={[0.065, -0.15, 0.02]} />

        {/* Vintage Envelope Attached to Right Leg */}
        <group ref={legEnvelopeRef} position={[0.065, -0.28, 0.02]}>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.007, 0.007, 0.12, 8]} />
            <meshStandardMaterial color="#8b1e24" />
          </mesh>
          <mesh position={[0, -0.01, 0]} rotation={[0.15, 0, 0]}>
            <boxGeometry args={[0.22, 0.02, 0.15]} />
            <meshStandardMaterial color="#eadbc2" roughness={0.7} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

class SceneErrorBoundary extends Component<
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

export function FinalLetterScene(props: FinalLetterSceneProps) {
  const [webglOk, setWebglOk] = useState(true);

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

  const fallback = (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl border border-[#D6B884]/20 bg-[#10121A]/85 p-8 text-center">
      <p className="font-editorial text-2xl italic text-[#D6B884]">
        A Midnight Delivery
      </p>
      <p className="mt-2 max-w-sm text-xs text-[#94A3B8]">
        A sealed letter awaits on the writing desk.
      </p>
      <button
        type="button"
        onClick={props.onDelivered}
        className="mt-5 rounded-full bg-[#D6B884] px-6 py-2 text-xs font-semibold tracking-[0.18em] uppercase text-[#07080C]"
      >
        Inspect the Envelope
      </button>
    </div>
  );

  if (!webglOk) return fallback;

  return (
    <SceneErrorBoundary fallback={fallback}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 2.2, 5.2], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
        className="h-full w-full"
      >
        <fogExp2 attach="fog" args={["#07080C", 0.05]} />
        <ambientLight intensity={0.4} color="#10121A" />
        {/* Soft Moonlight Key */}
        <directionalLight
          position={[-4, 6, 3]}
          intensity={1.35}
          color="#d8e3f8"
          castShadow
        />
        {/* Celestial Gold Rim Light on Feathers */}
        <spotLight
          position={[3.2, 4.5, -3.5]}
          angle={0.5}
          penumbra={0.75}
          intensity={45}
          color="#FFF4DC"
        />
        <Stars radius={45} depth={30} count={900} factor={2.2} fade speed={0.3} />
        <Sparkles count={28} scale={6} size={1.5} speed={0.2} color="#D6B884" />
        <Environment resolution={256}>
          <Lightformer
            form="rect"
            intensity={2.0}
            color="#fff4dc"
            position={[0, 6, -2]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[10, 8, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.3}
            color="#d6b884"
            position={[-5, 3, 2]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[6, 4, 1]}
          />
        </Environment>
        <CarrierPigeon {...props} />
        <ContactShadows
          position={[0, -0.02, 0]}
          opacity={0.6}
          scale={8}
          blur={2.2}
          far={4}
        />
      </Canvas>
    </SceneErrorBoundary>
  );
}
