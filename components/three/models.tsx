"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Edges } from "@react-three/drei";

const ORANGE = "#ff5a1f";
const SUN = "#ffd447";
const INK = "#11151c";
const INK_SOFT = "#273043";
const PAPER = "#fff3e2";
const ICE = "#9fe7ff";
const COBALT = "#2b4bff";

/** A six-sided crystal with pointed ends. Built from a lathe profile, so no model file is needed. */
export function useCrystalGeometry(radius = 0.78, height = 3.15) {
  const geometry = useMemo(() => {
    const points = [
      new THREE.Vector2(0.001, -height / 2),
      new THREE.Vector2(radius * 0.84, -height * 0.23),
      new THREE.Vector2(radius, -height * 0.05),
      new THREE.Vector2(radius, height * 0.14),
      new THREE.Vector2(radius * 0.82, height * 0.31),
      new THREE.Vector2(0.001, height / 2),
    ];
    const geo = new THREE.LatheGeometry(points, 6);
    geo.computeVertexNormals();
    return geo;
  }, [radius, height]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

/* ------------------------------------------------------------------ */
/* 1. Kristall                                                         */
/* ------------------------------------------------------------------ */

export function CrystalModel() {
  const group = useRef<THREE.Group>(null);
  const geometry = useCrystalGeometry(0.72, 2.55);

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += Math.min(delta, 0.05) * 0.28;
  });

  return (
    <group position={[0, 1.42, 0]}>
      <group ref={group}>
        <mesh geometry={geometry}>
          <meshPhysicalMaterial
            color="#8cc7ff"
            roughness={0.07}
            metalness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.05}
            transparent
            opacity={0.84}
            depthWrite={false}
            flatShading
            emissive="#2554ff"
            emissiveIntensity={0.22}
            envMapIntensity={1.4}
          />
          <Edges threshold={8} color="#f4fbff" />
        </mesh>
        <mesh position={[0, 0.04, 0]} rotation={[0.5, 0.2, 0.4]}>
          <octahedronGeometry args={[0.4, 0]} />
          <meshStandardMaterial
            color={ORANGE}
            emissive="#ff4a12"
            emissiveIntensity={1.5}
            roughness={0.3}
            flatShading
          />
        </mesh>
        <mesh rotation={[Math.PI / 2.3, 0, 0.35]}>
          <torusGeometry args={[1.08, 0.027, 10, 72]} />
          <meshStandardMaterial
            color={ORANGE}
            emissive="#ff5a1f"
            emissiveIntensity={0.8}
            roughness={0.3}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2.05, 0, -0.62]}>
          <torusGeometry args={[1.3, 0.018, 8, 72]} />
          <meshStandardMaterial
            color={PAPER}
            emissive="#ffe6bf"
            emissiveIntensity={0.45}
            roughness={0.3}
          />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Torii                                                            */
/* ------------------------------------------------------------------ */

const toriiMat = {
  color: "#ff5a26",
  emissive: "#ff3b00",
  emissiveIntensity: 0.16,
  roughness: 0.42,
  metalness: 0.08,
} as const;

export function ToriiModel() {
  const lantern = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!lantern.current) return;
    const s = 1 + Math.sin(state.clock.elapsedTime * 1.8) * 0.05;
    lantern.current.scale.setScalar(s);
  });

  return (
    <group position={[0, 0.06, 0]}>
      {/* Steinbasen */}
      {[-0.66, 0.66].map((x) => (
        <mesh key={`base-${x}`} position={[x, 0.09, 0]}>
          <cylinderGeometry args={[0.19, 0.24, 0.18, 18]} />
          <meshStandardMaterial color={INK} roughness={0.85} />
        </mesh>
      ))}

      {/* Pfosten */}
      {[-0.66, 0.66].map((x) => (
        <mesh key={`post-${x}`} position={[x, 1.08, 0]}>
          <cylinderGeometry args={[0.1, 0.125, 1.82, 20]} />
          <meshStandardMaterial {...toriiMat} />
        </mesh>
      ))}

      {/* Oberer Balken mit leicht hochgezogenen Enden */}
      <mesh position={[0, 2.1, 0]}>
        <boxGeometry args={[1.86, 0.17, 0.34]} />
        <meshStandardMaterial color={INK} roughness={0.45} metalness={0.15} />
      </mesh>
      <mesh position={[-1.04, 2.16, 0]} rotation={[0, 0, 0.26]}>
        <boxGeometry args={[0.42, 0.17, 0.38]} />
        <meshStandardMaterial color={INK} roughness={0.45} metalness={0.15} />
      </mesh>
      <mesh position={[1.04, 2.16, 0]} rotation={[0, 0, -0.26]}>
        <boxGeometry args={[0.42, 0.17, 0.38]} />
        <meshStandardMaterial color={INK} roughness={0.45} metalness={0.15} />
      </mesh>
      <mesh position={[0, 2.2, 0]}>
        <boxGeometry args={[1.7, 0.045, 0.38]} />
        <meshStandardMaterial {...toriiMat} />
      </mesh>

      {/* Zweiter Balken */}
      <mesh position={[0, 1.66, 0]}>
        <boxGeometry args={[1.72, 0.13, 0.2]} />
        <meshStandardMaterial {...toriiMat} />
      </mesh>

      {/* Stützen und Tafel */}
      {[-0.36, 0.36].map((x) => (
        <mesh key={`strut-${x}`} position={[x, 1.88, 0]}>
          <boxGeometry args={[0.07, 0.31, 0.11]} />
          <meshStandardMaterial {...toriiMat} />
        </mesh>
      ))}
      <mesh position={[0, 1.87, 0.02]}>
        <boxGeometry args={[0.27, 0.33, 0.16]} />
        <meshStandardMaterial color={PAPER} roughness={0.6} />
      </mesh>

      {/* Laterne */}
      <mesh position={[0, 1.48, 0.12]}>
        <cylinderGeometry args={[0.018, 0.018, 0.2, 8]} />
        <meshStandardMaterial color={INK} />
      </mesh>
      <mesh ref={lantern} position={[0, 1.32, 0.12]}>
        <sphereGeometry args={[0.115, 20, 16]} />
        <meshStandardMaterial
          color="#fff0b8"
          emissive="#ffc83d"
          emissiveIntensity={1.8}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Flipper                                                          */
/* ------------------------------------------------------------------ */

const BUMPERS: Array<{ p: [number, number, number]; c: string }> = [
  { p: [-0.32, 0.24, -0.72], c: ORANGE },
  { p: [0.13, 0.24, -0.36], c: SUN },
  { p: [-0.24, 0.24, -1.04], c: ICE },
];

export function FlipperModel() {
  const ball = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!ball.current) return;
    ball.current.rotation.y = state.clock.elapsedTime * 0.9;
    ball.current.position.x = 0.2 + Math.sin(state.clock.elapsedTime * 0.8) * 0.035;
  });

  return (
    <group position={[0, 0.92, 0]} rotation={[0.36, -0.12, 0]}>
      {/* Korpus */}
      <mesh>
        <boxGeometry args={[1.68, 0.16, 2.5]} />
        <meshStandardMaterial color={INK} roughness={0.5} metalness={0.25} />
      </mesh>
      {[-0.805, 0.805].map((x) => (
        <mesh key={`wall-${x}`} position={[x, 0.13, 0]}>
          <boxGeometry args={[0.07, 0.22, 2.5]} />
          <meshStandardMaterial color={INK_SOFT} roughness={0.42} metalness={0.25} />
        </mesh>
      ))}
      {[-0.865, 0.865].map((x) => (
        <mesh key={`rail-${x}`} position={[x, 0.02, 0]}>
          <boxGeometry args={[0.06, 0.09, 2.36]} />
          <meshStandardMaterial {...toriiMat} />
        </mesh>
      ))}
      <mesh position={[0, 0.13, 1.215]}>
        <boxGeometry args={[1.68, 0.22, 0.07]} />
        <meshStandardMaterial color={INK_SOFT} roughness={0.42} metalness={0.25} />
      </mesh>

      {/* Spielfeld */}
      <mesh position={[0, 0.105, 0]}>
        <boxGeometry args={[1.5, 0.04, 2.32]} />
        <meshStandardMaterial
          color="#0d2b4d"
          emissive="#0a2850"
          emissiveIntensity={0.5}
          roughness={0.3}
          metalness={0.4}
        />
      </mesh>

      {/* Grafiken auf dem Spielfeld */}
      <mesh position={[-0.42, 0.135, -0.5]} rotation={[0, 0.5, 0]}>
        <boxGeometry args={[0.12, 0.012, 1.25]} />
        <meshStandardMaterial color={COBALT} emissive={COBALT} emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0.22, 0.135, -0.62]} rotation={[0, -0.5, 0]}>
        <boxGeometry args={[0.1, 0.012, 1.0]} />
        <meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={0.5} />
      </mesh>

      {/* Bumper */}
      {BUMPERS.map(({ p, c }, i) => (
        <group key={i} position={p}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.16, 0.13, 22]} />
            <meshStandardMaterial
              color={c}
              emissive={c}
              emissiveIntensity={0.75}
              roughness={0.3}
            />
          </mesh>
          <mesh position={[0, 0.075, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.03, 18]} />
            <meshStandardMaterial color={PAPER} emissive="#fff3e2" emissiveIntensity={0.5} />
          </mesh>
        </group>
      ))}

      {/* Slingshots */}
      <group position={[-0.48, 0.19, 0.42]} rotation={[0, 0.55, 0]}>
        <mesh>
          <boxGeometry args={[0.48, 0.1, 0.12]} />
          <meshStandardMaterial color={SUN} emissive={SUN} emissiveIntensity={0.35} roughness={0.35} />
        </mesh>
      </group>
      <group position={[0.26, 0.19, 0.44]} rotation={[0, -0.55, 0]}>
        <mesh>
          <boxGeometry args={[0.38, 0.1, 0.12]} />
          <meshStandardMaterial color={SUN} emissive={SUN} emissiveIntensity={0.35} roughness={0.35} />
        </mesh>
      </group>

      {/* Flipper */}
      <group position={[-0.35, 0.2, 0.86]} rotation={[0, 0.42, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.062, 0.4, 6, 12]} />
          <meshStandardMaterial color={PAPER} roughness={0.32} metalness={0.2} />
        </mesh>
      </group>
      <group position={[0.28, 0.2, 0.86]} rotation={[0, -0.42, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.062, 0.4, 6, 12]} />
          <meshStandardMaterial color={PAPER} roughness={0.32} metalness={0.2} />
        </mesh>
      </group>

      {/* Kugel */}
      <mesh ref={ball} position={[0.2, 0.225, 0.32]}>
        <sphereGeometry args={[0.095, 26, 20]} />
        <meshStandardMaterial color="#e9eff8" roughness={0.12} metalness={1} envMapIntensity={1.4} />
      </mesh>

      {/* Abschussrampe */}
      <mesh position={[0.55, 0.15, 0.12]}>
        <boxGeometry args={[0.055, 0.2, 1.95]} />
        <meshStandardMaterial color={SUN} emissive={SUN} emissiveIntensity={0.25} roughness={0.4} />
      </mesh>
      <mesh position={[0.67, 0.2, 0.8]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.46, 12]} />
        <meshStandardMaterial color={SUN} roughness={0.35} metalness={0.3} />
      </mesh>
      <mesh position={[0.67, 0.2, 1.06]}>
        <sphereGeometry args={[0.075, 16, 12]} />
        <meshStandardMaterial color={ORANGE} roughness={0.35} />
      </mesh>

      {/* Hinterkasten mit Leuchtpanel */}
      <mesh position={[0, 0.52, -1.36]}>
        <boxGeometry args={[1.68, 0.82, 0.22]} />
        <meshStandardMaterial color={INK} roughness={0.45} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.52, -1.24]}>
        <boxGeometry args={[1.36, 0.48, 0.04]} />
        <meshStandardMaterial color={SUN} emissive={SUN} emissiveIntensity={0.9} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.57, -1.21]}>
        <boxGeometry args={[1.06, 0.2, 0.03]} />
        <meshStandardMaterial color={COBALT} emissive={COBALT} emissiveIntensity={0.85} roughness={0.3} />
      </mesh>
      {[
        { x: -0.42, c: ORANGE },
        { x: 0, c: "#c8f169" },
        { x: 0.42, c: ICE },
      ].map(({ x, c }) => (
        <mesh key={`lamp-${x}`} position={[x, 0.38, -1.215]}>
          <sphereGeometry args={[0.045, 14, 12]} />
          <meshStandardMaterial color={c} emissive={c} emissiveIntensity={1.6} />
        </mesh>
      ))}
      <mesh position={[0, 0.97, -1.36]}>
        <boxGeometry args={[1.8, 0.09, 0.3]} />
        <meshStandardMaterial {...toriiMat} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Ufo                                                              */
/* ------------------------------------------------------------------ */

export function UfoModel() {
  const float = useRef<THREE.Group>(null);
  const orbit = useRef<THREE.Group>(null);

  const beads = useMemo(() => {
    const count = 5;
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      return { x: Math.cos(a) * 1.46, z: Math.sin(a) * 1.46, c: i % 2 ? SUN : ICE };
    });
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (float.current) {
      float.current.position.y = 1.3 + Math.sin(t * 1.25) * 0.09;
      float.current.rotation.y = Math.sin(t * 0.35) * 0.12;
    }
    if (orbit.current) orbit.current.rotation.z += Math.min(delta, 0.05) * 0.55;
  });

  return (
    <group ref={float} position={[0, 1.3, 0]}>
      {/* Untertasse */}
      <mesh>
        <cylinderGeometry args={[0.7, 1.08, 0.2, 44]} />
        <meshPhysicalMaterial
          color="#d6efff"
          metalness={0.72}
          roughness={0.18}
          clearcoat={1}
          clearcoatRoughness={0.12}
          envMapIntensity={1.2}
        />
      </mesh>
      <mesh position={[0, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.06, 0.058, 12, 56]} />
        <meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={0.45} roughness={0.35} />
      </mesh>

      {/* Kuppel */}
      <mesh position={[0, 0.2, 0]} scale={[1, 0.76, 1]}>
        <sphereGeometry args={[0.5, 36, 24]} />
        <meshPhysicalMaterial
          color="#68dcff"
          roughness={0.05}
          metalness={0.1}
          clearcoat={1}
          transparent
          opacity={0.82}
          depthWrite={false}
          emissive="#1a8dff"
          emissiveIntensity={0.35}
        />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <sphereGeometry args={[0.16, 20, 16]} />
        <meshStandardMaterial color="#c8f169" emissive="#9be02f" emissiveIntensity={1.1} roughness={0.35} />
      </mesh>

      {/* Antenne */}
      <mesh position={[0, 0.62, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.22, 8]} />
        <meshStandardMaterial color={INK} />
      </mesh>
      <mesh position={[0, 0.75, 0]}>
        <sphereGeometry args={[0.05, 14, 12]} />
        <meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={1.5} />
      </mesh>

      {/* Licht unten */}
      <mesh position={[0, -0.15, 0]}>
        <sphereGeometry args={[0.3, 24, 18]} />
        <meshStandardMaterial color={SUN} emissive={SUN} emissiveIntensity={2} roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.52, 0]}>
        <coneGeometry args={[0.5, 0.8, 28, 1, true]} />
        <meshBasicMaterial
          color={SUN}
          transparent
          opacity={0.14}
          side={THREE.DoubleSide}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Ring aus Licht mit Begleitern */}
      <group ref={orbit} position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <torusGeometry args={[1.46, 0.02, 8, 80]} />
          <meshStandardMaterial color={ICE} emissive="#7fdcff" emissiveIntensity={0.9} roughness={0.3} />
        </mesh>
        {beads.map((b, i) => (
          <mesh key={i} position={[b.x, -b.z, 0]}>
            <sphereGeometry args={[0.075, 16, 12]} />
            <meshStandardMaterial color={b.c} emissive={b.c} emissiveIntensity={1.5} roughness={0.3} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
