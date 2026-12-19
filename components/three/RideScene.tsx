"use client";

import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, Sparkles } from "@react-three/drei";
import { clamp } from "@/lib/drag";
import { CrystalModel, ToriiModel } from "./models";

type ProgressRef = { current: number };

const RING_COLORS = ["#ff7a3d", "#8fdfff", "#ffd27a"];

const RINGS = [4, -1, -6, -11, -16, -21, -26, -31, -36, -41, -45.5].map((z, i) => ({
  z,
  color: RING_COLORS[i % RING_COLORS.length],
  sides: i % 2 === 0 ? 6 : 48,
  radius: i % 3 === 0 ? 3.15 : 3.45,
  turn: (i * 37 * Math.PI) / 180,
}));

const CRYSTALS = [
  { x: -2.25, y: 1.05, z: 2.4, s: 0.9 },
  { x: 2.1, y: -1.2, z: -3.4, s: 0.8 },
  { x: -2.15, y: 1.3, z: -9, s: 1.0 },
  { x: 2.35, y: -0.95, z: -15.5, s: 0.85 },
  { x: -2.35, y: -1.05, z: -21.5, s: 0.95 },
  { x: 2.1, y: 1.2, z: -27, s: 1.05 },
  { x: -2.2, y: 0.95, z: -33, s: 0.9 },
  { x: 2.25, y: -1.0, z: -38.5, s: 0.95 },
  { x: -2.1, y: 1.1, z: -42.2, s: 0.8 },
];

const SIDE_TORII = [
  { x: 2.05, y: -2.55, z: -8, s: 1.35 },
  { x: -2.05, y: -2.55, z: -20, s: 1.35 },
  { x: 2.05, y: -2.55, z: -32, s: 1.35 },
];

function CameraRig({ progressRef }: { progressRef: ProgressRef }) {
  const { camera, size } = useThree();
  const smooth = useRef(0);

  useLayoutEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = aspect < 0.82 ? 66 : aspect < 1.2 ? 58 : 52;
    cam.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = clamp(progressRef.current, 0, 1);
    smooth.current = THREE.MathUtils.damp(smooth.current, target, 7, dt);
    if (Math.abs(smooth.current - target) < 0.0002) smooth.current = target;

    const p = smooth.current;
    const camZ = THREE.MathUtils.lerp(7.5, -44.5, p);
    const camX = Math.sin(p * Math.PI * 2) * 0.9;
    const camY = 0.75 + Math.sin(p * Math.PI * 1.6) * 0.45;
    camera.position.set(camX, camY, camZ);
    camera.lookAt(Math.sin(p * Math.PI * 2 + 0.8) * 0.35, 0.55, camZ - 8);
  });

  return null;
}

export default function RideScene({
  progressRef,
  active,
}: {
  progressRef: ProgressRef;
  active: boolean;
}) {
  return (
    <Canvas
      camera={{ position: [0, 0.75, 7.5], fov: 52, near: 0.1, far: 120 }}
      dpr={[1, 1.6]}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0 }}
    >
      <color attach="background" args={["#0a0e17"]} />
      <fog attach="fog" args={["#0a0e17", 11, 43]} />

      <ambientLight intensity={0.6} />
      <hemisphereLight args={["#bcd6ff", "#2a1a0e", 0.7]} />
      <directionalLight position={[5, 10, 8]} intensity={2.5} color="#ffe2bd" />
      <directionalLight position={[-6, -2, -10]} intensity={1.2} color="#5475ff" />
      <pointLight position={[0, 2.2, -52.5]} intensity={34} distance={24} decay={2} color="#ff8a4a" />

      <Environment resolution={128} frames={1}>
        <Lightformer form="circle" intensity={3.5} color="#fff0d4" position={[4, 4, 4]} scale={5} />
        <Lightformer form="rect" intensity={3} color="#ff8a4a" position={[-4, 1, 3]} scale={[5, 2, 1]} />
        <Lightformer form="rect" intensity={3} color="#4a70ff" position={[0, -4, 2]} scale={[6, 3, 1]} />
      </Environment>

      <CameraRig progressRef={progressRef} />

      {/* Ringe: sechseckig oder rund, je nach Index */}
      {RINGS.map((ring, i) => (
        <group key={i} position={[0, 0.45, ring.z]} rotation={[0, 0, ring.turn]}>
          <mesh>
            <torusGeometry args={[ring.radius, 0.04, 8, ring.sides]} />
            <meshStandardMaterial
              color={ring.color}
              emissive={ring.color}
              emissiveIntensity={1.15}
              roughness={0.32}
              metalness={0.2}
            />
          </mesh>
          {[0, Math.PI].map((a) => (
            <mesh key={a} position={[Math.cos(a) * ring.radius, Math.sin(a) * ring.radius, 0]}>
              <sphereGeometry args={[0.11, 16, 12]} />
              <meshStandardMaterial
                color="#ffd447"
                emissive="#ffc83d"
                emissiveIntensity={1.7}
                roughness={0.3}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Torii seitlich der Flugbahn */}
      {SIDE_TORII.map((t, i) => (
        <group key={i} position={[t.x, t.y, t.z]} scale={t.s}>
          <ToriiModel />
        </group>
      ))}

      {/* Schwebende Kristalle */}
      {CRYSTALS.map((c, i) => (
        <group key={i} position={[c.x, c.y - 1.42 * c.s, c.z]} scale={c.s}>
          <CrystalModel />
        </group>
      ))}

      {/* Ziel: großes Tor vor der Sonne */}
      <mesh position={[0, 0.95, -56.4]}>
        <circleGeometry args={[5.0, 64]} />
        <meshBasicMaterial color="#ff6424" toneMapped={false} fog={false} />
      </mesh>
      <mesh position={[0, 0.95, -56.5]}>
        <ringGeometry args={[5.45, 5.53, 64]} />
        <meshBasicMaterial color="#ffd27a" toneMapped={false} fog={false} />
      </mesh>
      <group position={[0, -1.45, -51.4]} scale={2.05}>
        <ToriiModel />
      </group>

      <Sparkles
        count={100}
        scale={[9, 6, 54]}
        position={[0, 0.6, -23]}
        size={2.2}
        speed={0.25}
        opacity={0.75}
        color="#ffd58a"
      />
    </Canvas>
  );
}
