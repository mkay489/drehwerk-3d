"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Edges, Environment, Lightformer } from "@react-three/drei";
import { clamp, type DragState } from "@/lib/drag";
import { useCrystalGeometry } from "./models";

export type HeroPreset = "schraeg" | "vorn" | "seite";

export const HERO_PRESETS: Record<HeroPreset, { x: number; y: number }> = {
  schraeg: { x: -0.12, y: 0.56 },
  vorn: { x: -0.03, y: 0 },
  seite: { x: 0.06, y: -0.86 },
};

type SceneProps = {
  dragRef: RefObject<DragState>;
  preset: HeroPreset;
  presetNonce: number;
  auto: boolean;
  reduced: boolean;
};

const ORANGE = "#ff6a2b";
const ICE = "#9fe7ff";

const SATELLITES = [
  { position: [-1.78, 1.25, -0.35], scale: 0.42, speed: 0.9, phase: 0.2, color: ICE },
  { position: [1.82, 0.85, -0.55], scale: 0.36, speed: 1.1, phase: 1.4, color: "#fff1da" },
  { position: [1.62, -1.3, 0.15], scale: 0.46, speed: 0.8, phase: 2.6, color: ORANGE },
  { position: [-1.58, -1.42, -0.15], scale: 0.34, speed: 1.2, phase: 3.7, color: ICE },
  { position: [0.2, 2.05, -0.75], scale: 0.3, speed: 1.0, phase: 5.0, color: "#fff1da" },
] as const;

function CrystalRig({ dragRef, preset, presetNonce, auto, reduced }: SceneProps) {
  const { camera, size } = useThree();
  const root = useRef<THREE.Group>(null);
  const rig = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Group>(null);
  const ringB = useRef<THREE.Group>(null);
  const sats = useRef<Array<THREE.Group | null>>([]);

  const geometry = useCrystalGeometry(0.8, 3.15);
  const smallGeometry = useCrystalGeometry(0.2, 0.95);

  const rot = useRef({ x: -0.12, y: 0.9 });
  const vel = useRef({ x: 0, y: 0 });
  const snap = useRef({ x: HERO_PRESETS.schraeg.x, y: HERO_PRESETS.schraeg.y, active: true });
  const idle = useRef(0);

  // Choose a camera distance that keeps the rings inside narrow phone screens.
  useLayoutEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    camera.position.set(0, 0, aspect < 0.85 ? 8.7 : aspect < 1.2 ? 8.1 : 7.7);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  // Each preset click snaps from wherever the crystal is right now.
  useEffect(() => {
    const target = HERO_PRESETS[preset];
    const nearestY =
      rot.current.y + Math.atan2(Math.sin(target.y - rot.current.y), Math.cos(target.y - rot.current.y));
    snap.current = { x: target.x, y: nearestY, active: true };
    vel.current.x = 0;
    vel.current.y = 0;
    idle.current = 0;
  }, [preset, presetNonce]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const d = dragRef.current;

    // Zeiger, Finger und Pfeiltasten legen ihre Bewegung als Delta ab.
    if (d.pendingX !== 0 || d.pendingY !== 0) {
      const dx = d.pendingX;
      const dy = d.pendingY;
      d.pendingX = 0;
      d.pendingY = 0;

      const k = 0.0078;
      rot.current.y += dx * k;
      rot.current.x = clamp(rot.current.x + dy * k * 0.8, -0.95, 0.8);

      const now = performance.now();
      if (d.active) {
        const stepSeconds = Math.max(8, now - d.lastT) / 1000;
        vel.current.y = THREE.MathUtils.lerp(vel.current.y, (dx * k) / stepSeconds, 0.35);
        vel.current.x = THREE.MathUtils.lerp(vel.current.x, (dy * k * 0.8) / stepSeconds, 0.35);
      } else {
        // Tastendruck: kurzer, kontrollierter Schwung.
        vel.current.y = (dx * k) / 0.09;
        vel.current.x = (dy * k * 0.8) / 0.09;
      }
      d.lastT = now;
      d.moved = true;
      snap.current.active = false;
      idle.current = 0;
    }

    if (d.active) {
      // Beim Ziehen folgt der Kristall direkt dem Zeiger.
    } else if (snap.current.active) {
      rot.current.x = THREE.MathUtils.damp(rot.current.x, snap.current.x, 8, dt);
      rot.current.y = THREE.MathUtils.damp(rot.current.y, snap.current.y, 8, dt);
      if (
        Math.abs(rot.current.x - snap.current.x) < 0.002 &&
        Math.abs(rot.current.y - snap.current.y) < 0.002
      ) {
        rot.current.x = snap.current.x;
        rot.current.y = snap.current.y;
        snap.current.active = false;
        vel.current.x = 0;
        vel.current.y = 0;
      }
      idle.current = 0;
    } else {
      // Schwung beim Loslassen: Winkelgeschwindigkeit klingt langsam ab.
      rot.current.y += vel.current.y * dt;
      rot.current.x = clamp(rot.current.x + vel.current.x * dt, -0.95, 0.8);
      const decayY = Math.exp(-2.0 * dt);
      const decayX = Math.exp(-3.0 * dt);
      vel.current.y *= decayY;
      vel.current.x *= decayX;

      if (reduced) {
        vel.current.x = 0;
        vel.current.y = 0;
      } else if (auto) {
        idle.current += dt;
        if (idle.current > 1.2) {
          const ramp = Math.min(1, (idle.current - 1.2) / 1.4);
          rot.current.y += 0.24 * ramp * dt;
        }
      } else {
        idle.current = 0;
      }
    }

    // Ein kurzer Tipp gibt einen kleinen Anstoß.
    if (d.tap && !d.active) {
      d.tap = false;
      snap.current.active = false;
      if (!reduced) {
        vel.current.y += 2.3;
        vel.current.x += -0.45;
      }
      idle.current = 0;
    }

    if (rig.current) {
      rig.current.rotation.x = rot.current.x;
      rig.current.rotation.y = rot.current.y;
    }
    if (root.current) {
      root.current.position.y = Math.sin(t * 0.9) * 0.07;
    }
    if (core.current) {
      core.current.rotation.y = t * 0.9;
      core.current.rotation.x = t * 0.55;
      const pulse = 1 + Math.sin(t * 2.2) * 0.06;
      core.current.scale.setScalar(pulse);
    }
    if (ringA.current) ringA.current.rotation.z = t * 0.28 + 0.35;
    if (ringB.current) ringB.current.rotation.z = -t * 0.2 - 0.62;

    sats.current.forEach((sat, i) => {
      if (!sat) return;
      const s = SATELLITES[i];
      sat.position.y = s.position[1] + Math.sin(t * s.speed + s.phase) * 0.13;
      sat.rotation.y = t * 0.3 * (0.6 + i * 0.08) + s.phase;
      sat.rotation.z = Math.sin(t * 0.4 + s.phase) * 0.2;
    });
  });

  return (
    <group ref={root}>
      <group ref={rig}>
        {/* Hauptkristall */}
        <mesh geometry={geometry}>
          <meshPhysicalMaterial
            color="#5f92ff"
            roughness={0.07}
            metalness={0.16}
            clearcoat={1}
            clearcoatRoughness={0.05}
            transparent
            opacity={0.82}
            depthWrite={false}
            flatShading
            emissive="#1740ff"
            emissiveIntensity={0.24}
            envMapIntensity={1.55}
          />
          <Edges threshold={8} color="#eef8ff" />
        </mesh>

        {/* Leuchtender Kern */}
        <mesh ref={core}>
          <octahedronGeometry args={[0.52, 0]} />
          <meshStandardMaterial
            color={ORANGE}
            emissive="#ff4a12"
            emissiveIntensity={1.7}
            roughness={0.25}
            metalness={0.1}
            flatShading
          />
          <pointLight color={ORANGE} intensity={8} distance={6} decay={2} />
        </mesh>

        {/* Ringe */}
        <group ref={ringA} rotation={[Math.PI / 2.3, 0, 0]}>
          <mesh>
            <torusGeometry args={[1.55, 0.03, 12, 96]} />
            <meshStandardMaterial
              color={ORANGE}
              emissive={ORANGE}
              emissiveIntensity={0.75}
              roughness={0.3}
              metalness={0.15}
            />
          </mesh>
          {[1.55, -1.55].map((x) => (
            <mesh key={x} position={[x, 0, 0]}>
              <sphereGeometry args={[0.075, 16, 12]} />
              <meshStandardMaterial
                color="#ffd447"
                emissive="#ffd447"
                emissiveIntensity={1.1}
                roughness={0.3}
              />
            </mesh>
          ))}
        </group>

        <group ref={ringB} rotation={[Math.PI / 2.02, 0.2, 0]}>
          <mesh>
            <torusGeometry args={[1.86, 0.019, 8, 96]} />
            <meshStandardMaterial
              color="#fff2dd"
              emissive="#ffe5bd"
              emissiveIntensity={0.55}
              roughness={0.3}
            />
          </mesh>
          <mesh position={[1.86, 0, 0]}>
            <sphereGeometry args={[0.1, 18, 14]} />
            <meshStandardMaterial color="#9fe7ff" emissive="#7fdcff" emissiveIntensity={1.1} />
          </mesh>
        </group>

        {/* Kleine Begleiter */}
        {SATELLITES.map((s, i) => (
          <group
            key={i}
            ref={(node) => {
              sats.current[i] = node;
            }}
            position={[s.position[0], s.position[1], s.position[2]]}
            scale={s.scale}
          >
            <mesh geometry={smallGeometry}>
              <meshPhysicalMaterial
                color={s.color}
                roughness={0.12}
                metalness={0.15}
                clearcoat={1}
                flatShading
                emissive={s.color}
                emissiveIntensity={0.12}
              />
              <Edges threshold={8} color="#fff7ea" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

export default function HeroScene(props: SceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 7.7], fov: 36, near: 0.1, far: 60 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ width: "100%", height: "100%" }}
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 6, 5]} intensity={2.6} color="#fff1dc" />
      <directionalLight position={[-5, 2, -3]} intensity={1.3} color="#6f8cff" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="circle" intensity={4} color="#fff3dc" position={[4, 4, 4]} scale={5} />
        <Lightformer form="rect" intensity={3.2} color="#ff9a4d" position={[-4, 1, 3]} scale={[5, 2, 1]} />
        <Lightformer form="rect" intensity={3.2} color="#3f6bff" position={[0, -4, 2]} scale={[6, 3, 1]} />
        <Lightformer form="ring" intensity={2} color="#ffffff" position={[0, 5, -3]} scale={4} />
      </Environment>
      <CrystalRig {...props} />
    </Canvas>
  );
}
