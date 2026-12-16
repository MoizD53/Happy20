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
  Environment,
  Lightformer,
  MeshReflectorMaterial,
} from "@react-three/drei";
import * as THREE from "three";
import { GalleryItem } from "@/content/gallery";

export interface CameraRigState {
  px: number;
  py: number;
  pz: number;
  lx: number;
  ly: number;
  lz: number;
}

interface Museum3DSceneProps {
  items: GalleryItem[];
  activeId: string | null;
  cameraStateRef: React.MutableRefObject<CameraRigState>;
  isMobile: boolean;
}

/**
 * Loads a photograph texture with sRGB color space, mipmaps, linear filtering,
 * and max anisotropic filtering so close-up and wide views stay sharp.
 */
function useArtworkTexture(src: string) {
  const { gl } = useThree();
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let disposed = false;
    const loader = new THREE.TextureLoader();

    loader.load(
      src,
      (loaded) => {
        if (disposed) {
          loaded.dispose();
          return;
        }
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.generateMipmaps = true;
        loaded.minFilter = THREE.LinearMipmapLinearFilter;
        loaded.magFilter = THREE.LinearFilter;
        loaded.anisotropy = Math.min(gl.capabilities.getMaxAnisotropy(), 16);
        loaded.needsUpdate = true;
        setTexture(loaded);
      },
      undefined,
      () => {
        if (!disposed) setTexture(null);
      }
    );

    return () => {
      disposed = true;
      setTexture((prev) => {
        if (prev) prev.dispose();
        return null;
      });
    };
  }, [src, gl]);

  return texture;
}

/**
 * Front-wall mounted antique-gold frame with recessed photograph plane & warm picture light.
 */
function FramedArtwork({
  item,
  isFocused,
}: {
  item: GalleryItem;
  isFocused: boolean;
}) {
  const texture = useArtworkTexture(item.src);
  const [artW, artH] = item.frameSize;
  const border = 0.14;
  const depth = 0.09;
  const outerW = artW + border * 2;
  const outerH = artH + border * 2;

  const goldMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: isFocused ? "#ebd09a" : "#d4af72",
        metalness: 0.88,
        roughness: 0.22,
      }),
    [isFocused]
  );

  const innerLipMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#8e6e3c",
        metalness: 0.72,
        roughness: 0.34,
      }),
    []
  );

  useEffect(() => {
    return () => {
      goldMaterial.dispose();
      innerLipMaterial.dispose();
    };
  }, [goldMaterial, innerLipMaterial]);

  return (
    <group position={item.position} rotation={[0, item.rotationY, 0]}>
      {/* Dark backing board */}
      <mesh position={[0, 0, 0.01]}>
        <boxGeometry args={[outerW - 0.04, outerH - 0.04, 0.02]} />
        <meshStandardMaterial color="#0e1814" roughness={0.9} />
      </mesh>

      {/* Recessed Photograph Plane (exact aspect ratio, natural balanced exposure) */}
      {texture && (
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[artW, artH]} />
          <meshStandardMaterial
            map={texture}
            roughness={0.42}
            metalness={0.02}
            emissive="#ffffff"
            emissiveMap={texture}
            emissiveIntensity={0.08}
          />
        </mesh>
      )}

      {/* Inner Champagne-Gold Fillet Liner */}
      <mesh position={[0, artH / 2 + 0.015, 0.038]} material={innerLipMaterial}>
        <boxGeometry args={[artW + 0.04, 0.03, 0.042]} />
      </mesh>
      <mesh position={[0, -artH / 2 - 0.015, 0.038]} material={innerLipMaterial}>
        <boxGeometry args={[artW + 0.04, 0.03, 0.042]} />
      </mesh>
      <mesh position={[-artW / 2 - 0.015, 0, 0.038]} material={innerLipMaterial}>
        <boxGeometry args={[0.03, artH, 0.042]} />
      </mesh>
      <mesh position={[artW / 2 + 0.015, 0, 0.038]} material={innerLipMaterial}>
        <boxGeometry args={[0.03, artH, 0.042]} />
      </mesh>

      {/* Outer Beveled Antique-Gold Frame */}
      <mesh position={[0, artH / 2 + border / 2, depth / 2]} material={goldMaterial}>
        <boxGeometry args={[outerW, border, depth]} />
      </mesh>
      <mesh position={[0, -artH / 2 - border / 2, depth / 2]} material={goldMaterial}>
        <boxGeometry args={[outerW, border, depth]} />
      </mesh>
      <mesh position={[-artW / 2 - border / 2, 0, depth / 2]} material={goldMaterial}>
        <boxGeometry args={[border, artH, depth]} />
      </mesh>
      <mesh position={[artW / 2 + border / 2, 0, depth / 2]} material={goldMaterial}>
        <boxGeometry args={[border, artH, depth]} />
      </mesh>

      {/* Brass Picture Light Fixture Above Frame */}
      <group position={[0, outerH / 2 + 0.28, 0.28]}>
        <mesh position={[0, 0, -0.15]} material={goldMaterial}>
          <boxGeometry args={[0.18, 0.06, 0.26]} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} material={goldMaterial}>
          <cylinderGeometry args={[0.038, 0.046, Math.min(artW * 0.65, 1.3), 16]} />
        </mesh>
        <mesh position={[0, -0.028, 0]}>
          <boxGeometry args={[Math.min(artW * 0.58, 1.16), 0.018, 0.032]} />
          <meshStandardMaterial
            color="#fff5df"
            emissive="#ffe0a6"
            emissiveIntensity={isFocused ? 2.5 : 1.7}
          />
        </mesh>
        <pointLight
          position={[0, -0.18, 0.42]}
          color="#ffebc8"
          intensity={isFocused ? 24 : 15}
          distance={7.5}
          decay={1.2}
        />
      </group>
    </group>
  );
}

/**
 * Single front-facing luxury emerald-green exhibition wall matching the reference composition:
 * arched gold moulding, wainscoting panels, glowing wall sconces, fluted floral pedestals,
 * tufted velvet bench with draped throw, and dark reflective marble floor.
 */
function FrontGalleryArchitecture() {
  const wallMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#0e3124",
        roughness: 0.78,
        metalness: 0.06,
      }),
    []
  );

  const panelMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#0a251b",
        roughness: 0.74,
        metalness: 0.08,
      }),
    []
  );

  const goldTrimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#d4af72",
        metalness: 0.88,
        roughness: 0.22,
      }),
    []
  );

  const darkTrimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#071a13",
        roughness: 0.65,
        metalness: 0.08,
      }),
    []
  );

  useEffect(() => {
    return () => {
      wallMat.dispose();
      panelMat.dispose();
      goldTrimMat.dispose();
      darkTrimMat.dispose();
    };
  }, [wallMat, panelMat, goldTrimMat, darkTrimMat]);

  return (
    <group>
      {/* Reflective Dark Marble Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1.0]}>
        <planeGeometry args={[20, 14]} />
        <MeshReflectorMaterial
          blur={[280, 90]}
          resolution={512}
          mixBlur={0.85}
          mixStrength={20}
          roughness={0.32}
          depthScale={1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#0a1410"
          metalness={0.45}
          mirror={0.38}
        />
      </mesh>

      {/* Woven Gallery Rug Under Velvet Bench */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, -2.75]}>
        <planeGeometry args={[5.8, 3.1]} />
        <meshStandardMaterial color="#1a2721" roughness={0.94} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -2.75]}>
        <planeGeometry args={[5.45, 2.75]} />
        <meshStandardMaterial color="#15211c" roughness={0.94} />
      </mesh>

      {/* Grand Front-Facing Emerald Exhibition Wall */}
      <mesh position={[0, 3.4, -6.0]} material={wallMat}>
        <planeGeometry args={[20, 7.2]} />
      </mesh>

      {/* Upper Cornice & Crown Moulding */}
      <mesh position={[0, 6.45, -5.94]} material={darkTrimMat}>
        <boxGeometry args={[18, 0.28, 0.14]} />
      </mesh>
      <mesh position={[0, 6.28, -5.92]} material={goldTrimMat}>
        <boxGeometry args={[18, 0.06, 0.16]} />
      </mesh>

      {/* Lower Wainscoting & Gold Dado Rail */}
      <mesh position={[0, 0.16, -5.95]} material={darkTrimMat}>
        <boxGeometry args={[18, 0.32, 0.1]} />
      </mesh>
      <mesh position={[0, 0.98, -5.94]} material={goldTrimMat}>
        <boxGeometry args={[18, 0.04, 0.1]} />
      </mesh>
      {/* Recessed Wainscot Panels */}
      {[-6.2, -3.55, 0, 3.55, 6.2].map((px, idx) => {
        const w = idx === 2 ? 2.8 : idx === 1 || idx === 3 ? 2.2 : 1.5;
        return (
          <group key={px} position={[px, 0.6, -5.96]}>
            <mesh material={panelMat}>
              <boxGeometry args={[w, 0.56, 0.03]} />
            </mesh>
            <mesh position={[0, 0.28, 0.02]} material={goldTrimMat}>
              <boxGeometry args={[w + 0.04, 0.025, 0.02]} />
            </mesh>
            <mesh position={[0, -0.28, 0.02]} material={goldTrimMat}>
              <boxGeometry args={[w + 0.04, 0.025, 0.02]} />
            </mesh>
          </group>
        );
      })}

      {/* Grand Arched Champagne-Gold Moulding Framing the 3-Photo Exhibition */}
      <mesh position={[-5.15, 2.95, -5.93]} material={goldTrimMat}>
        <boxGeometry args={[0.06, 3.9, 0.08]} />
      </mesh>
      <mesh position={[5.15, 2.95, -5.93]} material={goldTrimMat}>
        <boxGeometry args={[0.06, 3.9, 0.08]} />
      </mesh>
      {/* Arch Curve Top */}
      <mesh position={[0, 4.9, -5.93]} material={goldTrimMat}>
        <torusGeometry args={[5.15, 0.045, 12, 72, Math.PI]} />
      </mesh>

      {/* Fluted Emerald Pilasters Outside the Arch */}
      {[-7.4, -5.45, 5.45, 7.4].map((px) => (
        <group key={px} position={[px, 3.3, -5.92]}>
          <mesh material={panelMat}>
            <boxGeometry args={[0.38, 6.2, 0.14]} />
          </mesh>
          <mesh position={[0, 0, 0.075]} material={goldTrimMat}>
            <boxGeometry args={[0.035, 5.9, 0.02]} />
          </mesh>
        </group>
      ))}

      {/* Glowing Brass Wall Sconces (Left & Right) */}
      {[-6.4, 6.4].map((sx) => (
        <group key={sx} position={[sx, 3.75, -5.84]}>
          <mesh position={[0, 0, -0.06]} material={goldTrimMat}>
            <boxGeometry args={[0.14, 0.65, 0.06]} />
          </mesh>
          <mesh material={goldTrimMat}>
            <cylinderGeometry args={[0.09, 0.09, 0.52, 16]} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.075, 0.075, 0.44, 16]} />
            <meshStandardMaterial
              color="#fff4db"
              emissive="#ffd999"
              emissiveIntensity={2.3}
            />
          </mesh>
          <pointLight
            position={[0, 0, 0.55]}
            color="#ffe3b5"
            intensity={22}
            distance={9}
            decay={1.3}
          />
        </group>
      ))}

      {/* Fluted Antique-Gold Pedestals & Ivory Floral Bouquets (Left & Right) */}
      {[-6.35, 6.35].map((px) => (
        <group key={px} position={[px, 0, -5.25]}>
          {/* Fluted Gold Column Pedestal */}
          <mesh position={[0, 0.06, 0]} material={goldTrimMat}>
            <boxGeometry args={[0.64, 0.12, 0.64]} />
          </mesh>
          <mesh position={[0, 0.72, 0]} material={goldTrimMat}>
            <cylinderGeometry args={[0.24, 0.26, 1.2, 20]} />
          </mesh>
          <mesh position={[0, 1.36, 0]} material={goldTrimMat}>
            <boxGeometry args={[0.58, 0.08, 0.58]} />
          </mesh>
          {/* Gold Urn */}
          <mesh position={[0, 1.56, 0]} material={goldTrimMat}>
            <cylinderGeometry args={[0.22, 0.13, 0.34, 20]} />
          </mesh>
          {/* Full Ivory Floral Bouquet */}
          {[
            [0, 1.88, 0, 0.17],
            [-0.15, 1.81, 0.1, 0.13],
            [0.15, 1.82, 0.08, 0.13],
            [0.05, 1.84, -0.12, 0.12],
            [-0.11, 1.9, -0.08, 0.12],
            [0.13, 1.9, -0.05, 0.11],
            [0, 1.79, 0.15, 0.11],
          ].map(([fx, fy, fz, fr], idx) => (
            <mesh key={idx} position={[fx, fy, fz]}>
              <sphereGeometry args={[fr, 14, 14]} />
              <meshStandardMaterial color="#f5efe4" roughness={0.72} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Tufted Emerald Velvet Bench with Draped Cream Throw Blanket */}
      <group position={[0, 0, -2.75]}>
        <mesh position={[0, 0.52, 0]}>
          <boxGeometry args={[2.75, 0.22, 0.88]} />
          <meshStandardMaterial color="#124030" roughness={0.82} />
        </mesh>
        {/* Draped Champagne-Cream Throw Blanket */}
        <mesh position={[0.82, 0.64, 0]}>
          <boxGeometry args={[0.74, 0.04, 0.92]} />
          <meshStandardMaterial color="#e8decb" roughness={0.92} />
        </mesh>
        <mesh position={[0.82, 0.45, 0.46]}>
          <boxGeometry args={[0.74, 0.38, 0.04]} />
          <meshStandardMaterial color="#dfd3bd" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.39, 0]} material={goldTrimMat}>
          <boxGeometry args={[2.7, 0.05, 0.84]} />
        </mesh>
        {[
          [-1.22, 0.19, -0.35],
          [1.22, 0.19, -0.35],
          [-1.22, 0.19, 0.35],
          [1.22, 0.19, 0.35],
        ].map(([lx, ly, lz], i) => (
          <mesh key={i} position={[lx, ly, lz]} material={goldTrimMat}>
            <cylinderGeometry args={[0.032, 0.024, 0.38, 12]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * Smooth 3D Camera Rig driven by GSAP ScrollTrigger via cameraStateRef.
 */
function CameraRig({
  cameraStateRef,
  isMobile,
}: {
  cameraStateRef: React.MutableRefObject<CameraRigState>;
  isMobile: boolean;
}) {
  const { camera } = useThree();
  const lookTargetRef = useRef(new THREE.Vector3(0, 2.55, -6.0));

  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    persp.fov = isMobile ? 56 : 45;
    persp.updateProjectionMatrix();
  }, [camera, isMobile]);

  useFrame((_, delta) => {
    const target = cameraStateRef.current;
    const damp = 1 - Math.exp(-8 * Math.min(delta, 0.05));

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, target.px, damp);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, target.py, damp);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, target.pz, damp);

    lookTargetRef.current.x = THREE.MathUtils.lerp(
      lookTargetRef.current.x,
      target.lx,
      damp
    );
    lookTargetRef.current.y = THREE.MathUtils.lerp(
      lookTargetRef.current.y,
      target.ly,
      damp
    );
    lookTargetRef.current.z = THREE.MathUtils.lerp(
      lookTargetRef.current.z,
      target.lz,
      damp
    );

    camera.lookAt(lookTargetRef.current);
  });

  return null;
}

class SceneErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function Museum3DScene({
  items,
  activeId,
  cameraStateRef,
  isMobile,
}: Museum3DSceneProps) {
  return (
    <SceneErrorBoundary
      fallback={
        <div className="flex h-full w-full items-center justify-center bg-[#091510] text-sm text-[#C9A878]">
          3D Museum Gallery unavailable on this device.
        </div>
      }
    >
      <Canvas
        dpr={[1, 2]}
        camera={{
          position: [0, 2.55, 3.6],
          fov: isMobile ? 56 : 45,
          near: 0.1,
          far: 50,
        }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        className="h-full w-full"
      >
        <color attach="background" args={["#071711"]} />
        <fog attach="fog" args={["#071711", 16, 34]} />

        {/* Self-contained Warm Metallic Environment Reflections */}
        <Environment resolution={256}>
          <Lightformer
            form="rect"
            intensity={2.2}
            color="#ffe5bc"
            position={[0, 6, -2]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[12, 8, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.5}
            color="#d4af72"
            position={[-7, 3, -2]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[8, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.5}
            color="#d4af72"
            position={[7, 3, -2]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[8, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.1}
            color="#1c4c3a"
            position={[0, 2, 6]}
            rotation={[0, Math.PI, 0]}
            scale={[14, 6, 1]}
          />
        </Environment>

        {/* Balanced Museum Ambient & Warm Front Fill Lighting */}
        <ambientLight intensity={0.95} color="#f3eadb" />
        <hemisphereLight args={["#ffefd6", "#0e2e22", 0.85]} />
        <pointLight
          position={[0, 5.2, 0.5]}
          color="#ffe7c2"
          intensity={38}
          distance={20}
          decay={1.2}
        />

        <CameraRig cameraStateRef={cameraStateRef} isMobile={isMobile} />
        <FrontGalleryArchitecture />

        {items.map((item) => (
          <FramedArtwork
            key={item.id}
            item={item}
            isFocused={activeId === item.id}
          />
        ))}
      </Canvas>
    </SceneErrorBoundary>
  );
}
