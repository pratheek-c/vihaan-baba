
import React, { useRef, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment } from "@react-three/drei";
import * as THREE from "three";

// ── Color palette (matching the boy in image) ──────────────────────────────
const C = {
  skin:         "#C4865A",
  skinDark:     "#A06040",
  skinHead:     "#B87850",
  orange:       "#FF6A00",
  orangeLight:  "#FF8C2A",
  orangeDark:   "#E85500",
  borderGreen:  "#1A6B55",
  borderTeal:   "#4ECDC4",
  eyeWhite:     "#F8F4EE",
  iris:         "#2A1A08",
  pupil:        "#060606",
  tilak:        "#EEEADC",
  kumkum:       "#CC2200",
  lip:          "#7A4030",
  lipLower:     "#8A4832",
  sacredThread: "#EEE8D0",
  wristband:    "#8B5E3C",
  halo:         "#FFD369",
  haloRing:     "#FFAA00",
  haloInner:    "#FFDD66",
  haloPetal:    "#FFBB33",
  floor:        "#3D1F5E",
};

// ── Props ──────────────────────────────────────────────────────────────────
export interface AvatarProps {
  isTalking?: boolean;
  getAmplitude?: () => number;
}

// ── Camera rig ─────────────────────────────────────────────────────────────
function CameraRig() {
  const { camera } = useThree();
  useEffect(() => {
    camera.position.set(0, 1.2, 6);
    (camera as THREE.PerspectiveCamera).fov = 35;
    camera.lookAt(0, 0.8, 0);
    (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  }, [camera]);
  return null;
}

// ── Lights ─────────────────────────────────────────────────────────────────
function Lights() {
  return (
    <>
      <ambientLight intensity={0.6} color="#fff8e7" />
      <directionalLight
        position={[3, 6, 5]}
        intensity={1.4}
        color="#fff5dd"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-3, 2, -2]} intensity={0.4} color="#ffccaa" />
      <directionalLight position={[0, 3, -5]}  intensity={0.3} color="#ff9933" />
    </>
  );
}

// ── Helpers ────────────────────────────────────────────────────────────────
function mat(color: string, roughness = 0.75, metalness = 0, extra?: Partial<THREE.MeshStandardMaterialParameters>) {
  return <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} {...extra} />;
}

// ── Eye sub-component ──────────────────────────────────────────────────────
function Eye({ x }: { x: number }) {
  return (
    <group position={[x, 0.05, 0.35]}>
      {/* socket */}
      <mesh scale={[1.1, 0.85, 0.5]}>
        <sphereGeometry args={[0.085, 16, 16]} />
        {mat(C.skinDark, 0.9)}
      </mesh>
      {/* white */}
      <mesh>
        <sphereGeometry args={[0.075, 20, 20]} />
        {mat(C.eyeWhite, 0.5)}
      </mesh>
      {/* iris */}
      <mesh position={[0, 0, 0.04]}>
        <sphereGeometry args={[0.048, 16, 16]} />
        {mat(C.iris, 0.3)}
      </mesh>
      {/* pupil */}
      <mesh position={[0, 0, 0.065]}>
        <sphereGeometry args={[0.025, 12, 12]} />
        {mat(C.pupil, 0.2)}
      </mesh>
      {/* eyelid */}
      <mesh position={[0, 0.01, 0.01]} scale={[1, 0.6, 0.8]}>
        <sphereGeometry args={[0.08, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.4]} />
        {mat(C.skin)}
      </mesh>
    </group>
  );
}

// ── Sacred thread curve ────────────────────────────────────────────────────
function SacredThread() {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 32; i++) {
    const t     = i / 32;
    const angle = t * Math.PI * 1.1 - Math.PI * 0.05;
    pts.push(new THREE.Vector3(Math.cos(angle) * 0.29, 0.6 - t * 0.55, Math.sin(angle) * 0.29));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return (
    <mesh>
      <tubeGeometry args={[curve, 32, 0.008, 8, false]} />
      {mat(C.sacredThread, 0.95)}
    </mesh>
  );
}

// ── Halo ───────────────────────────────────────────────────────────────────
function Halo() {
  const haloRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (haloRef.current) haloRef.current.rotation.z += delta * 0.12;
  });

  const petals = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return (
      <mesh key={i} position={[Math.cos(a) * 0.58, Math.sin(a) * 0.58, 0]} rotation={[0, 0, a]}>
        <boxGeometry args={[0.04, 0.12, 0.008]} />
        {mat(C.haloPetal, 0.4, 0.3, { transparent: true, opacity: 0.55 })}
      </mesh>
    );
  });

  return (
    <group ref={haloRef} position={[0, 1.9, -0.55]}>
      {/* glow disc */}
      <mesh>
        <circleGeometry args={[0.7, 64]} />
        {mat(C.halo, 0.3, 0.3, { transparent: true, opacity: 0.18, side: THREE.DoubleSide })}
      </mesh>
      {/* outer ring */}
      <mesh>
        <torusGeometry args={[0.68, 0.025, 8, 64]} />
        {mat(C.haloRing, 0.2, 0.5, { transparent: true, opacity: 0.6 })}
      </mesh>
      {/* inner ring */}
      <mesh>
        <torusGeometry args={[0.5, 0.012, 8, 48]} />
        {mat(C.haloInner, 0.3, 0.4, { transparent: true, opacity: 0.5 })}
      </mesh>
      {petals}
    </group>
  );
}

// ── Head ───────────────────────────────────────────────────────────────────
function Head({ isTalking, getAmplitude }: AvatarProps) {
  const headGroupRef = useRef<THREE.Group>(null);
  const mouthRef     = useRef<THREE.Group>(null);
  const t            = useRef(0);

  useFrame((_, delta) => {
    t.current += delta;
    // mouth animation
    if (mouthRef.current) {
      const amp  = getAmplitude ? getAmplitude() : 0;
      const open = isTalking ? Math.max(0.05, amp * 0.5) : 1;
      mouthRef.current.scale.y = open;
    }
  });

  return (
    <group ref={headGroupRef} position={[0, 1.35, 0]}>
      {/* ── skull ── */}
      <mesh scale={[1, 1.08, 0.95]} castShadow>
        <sphereGeometry args={[0.42, 40, 40]} />
        {mat(C.skinHead, 0.65)}
      </mesh>

      {/* crown highlight */}
      <mesh position={[0, 0.05, 0]} scale={[1, 0.4, 1]}>
        <sphereGeometry args={[0.38, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        {mat("#C8905E", 0.5, 0, { transparent: true, opacity: 0.2 })}
      </mesh>

      {/* ears */}
      {([-1, 1] as const).map((side) => (
        <mesh key={side} position={[side * 0.41, -0.03, 0]} scale={[0.55, 0.8, 0.6]} castShadow>
          <sphereGeometry args={[0.07, 16, 16]} />
          {mat(C.skinDark)}
        </mesh>
      ))}

      {/* eyes */}
      <Eye x={-0.155} />
      <Eye x={ 0.155} />

      {/* eyebrows */}
      {([-1, 1] as const).map((side) => (
        <mesh key={side} position={[side * 0.155, 0.15, 0.38]} rotation={[0, 0, side * 0.08]}>
          <boxGeometry args={[0.1, 0.015, 0.01]} />
          {mat(C.skinDark)}
        </mesh>
      ))}

      {/* nose */}
      <group position={[0, -0.02, 0.41]}>
        <mesh>
          <sphereGeometry args={[0.025, 12, 12]} />
          {mat(C.skinDark)}
        </mesh>
        <mesh position={[0, -0.03, 0.015]} scale={[1.3, 0.9, 1]}>
          <sphereGeometry args={[0.032, 12, 12]} />
          {mat(C.skinDark)}
        </mesh>
        {([-1, 1] as const).map((side) => (
          <mesh key={side} position={[side * 0.03, -0.04, 0.005]}>
            <sphereGeometry args={[0.02, 10, 10]} />
            {mat(C.skinDark)}
          </mesh>
        ))}
      </group>

      {/* mouth */}
      <group ref={mouthRef} position={[0, -0.16, 0.39]}>
        <mesh scale={[1.5, 0.6, 0.8]}>
          <sphereGeometry args={[0.05, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          {mat(C.lip)}
        </mesh>
        <mesh scale={[1.3, 0.5, 0.7]}>
          <sphereGeometry args={[0.06, 14, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5]} />
          {mat(C.lipLower)}
        </mesh>
      </group>

      {/* tilak – vertical line */}
      <mesh position={[0, 0.25, 0.41]}>
        <boxGeometry args={[0.016, 0.1, 0.008]} />
        {mat(C.tilak, 0.9, 0, { emissive: C.tilak, emissiveIntensity: 0.15 })}
      </mesh>

      {/* tilak – U-sides */}
      {([-1, 1] as const).map((side) => (
        <React.Fragment key={side}>
          <mesh position={[side * 0.018, 0.22, 0.41]}>
            <boxGeometry args={[0.012, 0.06, 0.006]} />
            {mat(C.tilak, 0.9, 0, { emissive: C.tilak, emissiveIntensity: 0.15 })}
          </mesh>
          <mesh position={[side * 0.018, 0.19, 0.41]}>
            <sphereGeometry args={[0.008, 8, 8]} />
            {mat(C.tilak, 0.9, 0, { emissive: C.tilak, emissiveIntensity: 0.15 })}
          </mesh>
        </React.Fragment>
      ))}

      {/* kumkum dot */}
      <mesh position={[0, 0.21, 0.42]}>
        <sphereGeometry args={[0.012, 12, 12]} />
        {mat(C.kumkum, 0.8, 0, { emissive: "#880000", emissiveIntensity: 0.3 })}
      </mesh>
    </group>
  );
}

// ── Body ───────────────────────────────────────────────────────────────────
function Body() {
  const folds = [0, 1, 2].map((i) => ({
    pos:  [-0.08, 0.55 - i * 0.08, 0.1] as [number, number, number],
    r:    0.25 - i * 0.04,
  }));

  return (
    <group>
      {/* torso */}
      <mesh position={[0, 0.35, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.32, 0.75, 24]} />
        {mat(C.orange, 0.85)}
      </mesh>

      {/* angavastra shawl */}
      <mesh position={[-0.04, 0.4, 0.02]} castShadow>
        <cylinderGeometry args={[0.31, 0.36, 0.65, 24, 1, false, Math.PI * 0.1, Math.PI * 1.2]} />
        {mat(C.orangeLight, 0.8)}
      </mesh>

      {/* chest fold */}
      <mesh position={[-0.05, 0.55, 0.18]} scale={[1.1, 0.4, 0.6]} castShadow>
        <sphereGeometry args={[0.28, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        {mat(C.orangeLight, 0.8)}
      </mesh>

      {/* cloth fold lines */}
      {folds.map((f, i) => (
        <mesh key={i} position={f.pos} rotation={[Math.PI * 0.3, 0, Math.PI * 0.2]}>
          <torusGeometry args={[f.r, 0.008, 6, 24, Math.PI * 0.6]} />
          {mat(C.orangeDark, 0.9)}
        </mesh>
      ))}

      {/* sacred thread */}
      <SacredThread />

      {/* dhoti body */}
      <mesh position={[0, -0.5, 0]} castShadow>
        <cylinderGeometry args={[0.36, 0.3, 1.1, 28]} />
        {mat(C.orange, 0.85)}
      </mesh>

      {/* border top – green */}
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[0.365, 0.365, 0.065, 28]} />
        {mat(C.borderGreen, 0.6, 0.1)}
      </mesh>

      {/* border accent – teal stripe */}
      <mesh position={[0, -0.015, 0]}>
        <cylinderGeometry args={[0.367, 0.367, 0.022, 28]} />
        {mat(C.borderTeal, 0.5, 0.2)}
      </mesh>

      {/* border dots */}
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.367, -0.015, Math.sin(a) * 0.367]}>
            <sphereGeometry args={[0.012, 6, 6]} />
            {mat(C.borderTeal, 0.5, 0.2)}
          </mesh>
        );
      })}

      {/* border bottom */}
      <mesh position={[0, -1.02, 0]}>
        <cylinderGeometry args={[0.305, 0.305, 0.06, 28]} />
        {mat(C.borderGreen, 0.6, 0.1)}
      </mesh>

      {/* dhoti pleat */}
      <mesh position={[0, -0.5, 0.34]}>
        <boxGeometry args={[0.08, 0.9, 0.04]} />
        {mat(C.orangeDark, 0.9)}
      </mesh>

      {/* knot / tie string */}
      <mesh position={[0, 0.01, 0.35]}>
        <sphereGeometry args={[0.04, 12, 12]} />
        {mat("#FFE0A0", 0.9)}
      </mesh>

      {/* drape tail */}
      <mesh position={[-0.18, -0.5, 0.3]} rotation={[0, 0, 0.2]}>
        <boxGeometry args={[0.22, 0.5, 0.04]} />
        {mat(C.orangeLight, 0.8)}
      </mesh>

      {/* lower dhoti */}
      <mesh position={[0, -1.22, 0]}>
        <cylinderGeometry args={[0.28, 0.18, 0.5, 24]} />
        {mat(C.orange, 0.85)}
      </mesh>

      {/* legs */}
      {([-1, 1] as const).map((side) => (
        <React.Fragment key={side}>
          <mesh position={[side * 0.13, -1.6, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.085, 0.4, 16]} />
            {mat(C.skin)}
          </mesh>
          <mesh position={[side * 0.13, -1.83, 0.04]} scale={[0.85, 0.5, 1.3]}>
            <sphereGeometry args={[0.09, 14, 10]} />
            {mat(C.skinDark)}
          </mesh>
        </React.Fragment>
      ))}

      {/* upper arms */}
      {([-1, 1] as const).map((side) => (
        <mesh key={side} position={[side * 0.36, 0.22, -0.02]} rotation={[0, 0, side * 0.35]} castShadow>
          <cylinderGeometry args={[0.07, 0.065, 0.42, 14]} />
          {mat(C.skin)}
        </mesh>
      ))}

      {/* forearms – folded forward */}
      {([-1, 1] as const).map((side) => (
        <mesh key={side} position={[side * 0.18, -0.05, 0.22]} rotation={[0.7, 0, side * 1.2]} castShadow>
          <cylinderGeometry args={[0.062, 0.058, 0.36, 14]} />
          {mat(C.skin)}
        </mesh>
      ))}

      {/* hands clasped */}
      {([-1, 1] as const).map((side) => (
        <mesh key={side} position={[side * 0.06, 0.0, 0.42]} scale={[1.1, 0.8, 0.9]} castShadow>
          <sphereGeometry args={[0.07, 14, 14]} />
          {mat(C.skinDark)}
        </mesh>
      ))}

      {/* wristband */}
      <mesh position={[-0.18, 0.08, 0.35]} rotation={[0.7, 0, 1.2]}>
        <torusGeometry args={[0.065, 0.015, 10, 20]} />
        {mat(C.wristband, 0.7, 0.1)}
      </mesh>
    </group>
  );
}

// ── Complete avatar model ──────────────────────────────────────────────────
function AvatarModel({ isTalking, getAmplitude }: AvatarProps) {
  const rootRef  = useRef<THREE.Group>(null);
  const clock    = useRef(0);

  useFrame((_, delta) => {
    clock.current += delta;
    const t = clock.current;
    if (rootRef.current) {
      rootRef.current.position.y = Math.sin(t * 0.8) * 0.018;
      rootRef.current.rotation.y = Math.sin(t * 0.3) * 0.04;
    }
  });

  return (
    <group ref={rootRef}>
      {/* shadow floor disc */}
      <mesh position={[0, -2.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.2, 48]} />
        {mat(C.floor, 0.9, 0, { transparent: true, opacity: 0.5 })}
      </mesh>

      {/* neck */}
      <mesh position={[0, 0.78, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.15, 0.22, 20]} />
        {mat(C.skin)}
      </mesh>

      <Head isTalking={isTalking} getAmplitude={getAmplitude} />
      <Body />
      <Halo />
    </group>
  );
}

// ── Root export ────────────────────────────────────────────────────────────
export default function Avatar({ isTalking = false, getAmplitude }: AvatarProps) {
  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Canvas camera={{ fov: 35 }} shadows>
        <CameraRig />
        <Lights />
        <AvatarModel isTalking={isTalking} getAmplitude={getAmplitude} />
        <ContactShadows position={[0, -2.05, 0]} opacity={0.35} scale={6} blur={2} />
        <Environment preset="studio" />
      </Canvas>
    </div>
  );
}