"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { clamp } from "@/lib/drag";
import { MOODS, REACTION_PARAMS, type ReactionMode, type ReactionMood } from "@/lib/reaction";

type SceneProps = {
  mode: ReactionMode;
  mood: ReactionMood;
  pulse: number;
  hovered: boolean;
  reduced: boolean;
};

const UP = new THREE.Vector3(0, 1, 0);

function ReactionRig({ mode, mood, pulse, hovered, reduced }: SceneProps) {
  const { camera, size } = useThree();
  const root = useRef<THREE.Group>(null);
  const ball = useRef<THREE.Group>(null);
  const body = useRef<THREE.Mesh>(null);
  const orbit = useRef<THREE.Group>(null);
  const coreMat = useRef<THREE.MeshPhysicalMaterial>(null);
  const spikes = useRef<Array<THREE.Group | null>>([]);
  const firstPulse = useRef(true);

  const spring = useRef({ value: 0.22, velocity: 0 });
  const spinAngle = useRef(0);
  const spinVelocity = useRef(0);

  const spikeGeom = useMemo(() => new THREE.ConeGeometry(0.135, 0.62, 6), []);
  const spikeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#141a26",
        roughness: 0.36,
        metalness: 0.25,
        envMapIntensity: 0.9,
      }),
    [],
  );

  // 26 Stacheln gleichmäßig auf einer Kugel verteilen (Fibonacci-Muster).
  const spikeDirs = useMemo(() => {
    const count = 26;
    const golden = Math.PI * (3 - Math.sqrt(5));
    return Array.from({ length: count }, (_, i) => {
      const y = 1 - (i / (count - 1)) * 2;
      const radius = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      const dir = new THREE.Vector3(Math.cos(theta) * radius, y, Math.sin(theta) * radius).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(UP, dir);
      return { dir, quat };
    });
  }, []);

  const targetColor = useMemo(() => new THREE.Color(MOODS[mood].color), [mood]);
  const targetEmissive = useMemo(() => new THREE.Color(MOODS[mood].emissive), [mood]);

  useEffect(() => {
    return () => {
      spikeGeom.dispose();
      spikeMat.dispose();
    };
  }, [spikeGeom, spikeMat]);

  useLayoutEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    camera.position.set(0, 0, aspect < 0.85 ? 7.3 : aspect < 1.15 ? 6.4 : 5.9);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  // Jeder Klick gibt Schwung. Mehrere Klicks hintereinander addieren sich,
  // auch wenn die Feder noch mitten in der Bewegung ist.
  useEffect(() => {
    if (firstPulse.current) {
      firstPulse.current = false;
      return;
    }
    if (reduced) {
      spring.current.value = Math.max(spring.current.value, 0.7);
      return;
    }
    spring.current.velocity += mode === "wild" ? 7.5 : 5.6;
    spinVelocity.current += mode === "wild" ? 4.0 : 2.6;
  }, [pulse, mode, reduced]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const params = REACTION_PARAMS[mode];
    const target = hovered ? (reduced ? 0.55 : 0.9) : 0.22;

    if (reduced) {
      spring.current.value = THREE.MathUtils.damp(spring.current.value, target, 9, dt);
      spring.current.velocity = 0;
    } else {
      // Einfache Feder: a = k * (Ziel - x) - c * v. Sie liest immer den aktuellen Stand.
      spring.current.velocity += (params.k * (target - spring.current.value) - params.c * spring.current.velocity) * dt;
      spring.current.value += spring.current.velocity * dt;
      if (spring.current.value < 0) {
        spring.current.value = 0;
        spring.current.velocity *= -0.3;
      }
      spring.current.value = Math.min(spring.current.value, 1.75);
    }

    const energy = clamp(spring.current.value, 0, 1.75);

    spikes.current.forEach((spike) => {
      if (!spike) return;
      const s = 0.56 + energy * 0.82;
      spike.scale.set(s, s, s);
    });

    if (ball.current) {
      const s = 1 + energy * 0.055;
      ball.current.scale.setScalar(s);
      spinVelocity.current *= Math.exp(-1.7 * dt);
      spinAngle.current += (spinVelocity.current + (reduced ? 0.12 : 0.2 + energy * 0.55)) * dt;
      ball.current.rotation.y = spinAngle.current;
    }

    if (body.current) {
      const squash = Math.sin(energy * 2.6) * 0.028;
      body.current.scale.set(1 - squash, 1 + squash * 1.15, 1 - squash);
    }

    if (root.current) {
      root.current.position.y = reduced ? 0 : Math.sin(t * 1.15) * 0.07;
      root.current.rotation.x = reduced ? 0 : Math.sin(t * 0.55) * 0.09;
      root.current.rotation.z = reduced ? 0 : Math.cos(t * 0.42) * 0.05;
    }

    if (orbit.current) {
      orbit.current.rotation.z += (0.28 + energy * 1.25) * dt;
    }

    if (coreMat.current) {
      const blend = 1 - Math.exp(-7 * dt);
      coreMat.current.color.lerp(targetColor, blend);
      coreMat.current.emissive.lerp(targetEmissive, blend);
    }
  });

  return (
    <group ref={root}>
      <group ref={ball}>
        {/* Weicher Kern */}
        <mesh ref={body}>
          <sphereGeometry args={[0.98, 64, 48]} />
          <meshPhysicalMaterial
            ref={coreMat}
            color={MOODS[0].color}
            emissive={MOODS[0].emissive}
            emissiveIntensity={0.42}
            roughness={0.22}
            metalness={0.08}
            clearcoat={1}
            clearcoatRoughness={0.14}
            envMapIntensity={1.15}
          />
        </mesh>

        {/* Stacheln */}
        {spikeDirs.map(({ dir, quat }, i) => (
          <group
            key={i}
            ref={(node) => {
              spikes.current[i] = node;
            }}
            position={[dir.x * 0.92, dir.y * 0.92, dir.z * 0.92]}
            quaternion={quat}
            scale={0.8}
          >
            <mesh geometry={spikeGeom} material={spikeMat} position={[0, 0.31, 0]} />
          </group>
        ))}
      </group>

      {/* Orbit-Ring aus kleinen Kugeln */}
      <group ref={orbit} rotation={[1.05, 0, 0.42]}>
        <mesh>
          <torusGeometry args={[2.04, 0.02, 8, 96]} />
          <meshStandardMaterial color="#11151c" roughness={0.45} metalness={0.2} />
        </mesh>
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((a, i) => (
          <mesh key={a} position={[Math.cos(a) * 2.04, Math.sin(a) * 2.04, 0]}>
            <sphereGeometry args={[i === 1 ? 0.1 : 0.072, 18, 14]} />
            <meshStandardMaterial
              color={i === 1 ? "#2b4bff" : i === 3 ? "#fff7ea" : "#11151c"}
              roughness={0.3}
              metalness={i === 1 ? 0.2 : 0.05}
              emissive={i === 1 ? "#2b4bff" : "#000000"}
              emissiveIntensity={i === 1 ? 0.35 : 0}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function ReactionScene(props: SceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5.9], fov: 38, near: 0.1, far: 40 }}
      dpr={[1, 1.6]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0 }}
    >
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 6, 5]} intensity={2.4} color="#fff7e8" />
      <directionalLight position={[-5, -1, 2]} intensity={1.2} color="#ffb060" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="circle" intensity={4} color="#fff8ec" position={[4, 4, 4]} scale={5} />
        <Lightformer form="rect" intensity={3} color="#ffb36b" position={[-4, 1, 3]} scale={[5, 2, 1]} />
        <Lightformer form="rect" intensity={3.2} color="#5a7cff" position={[2, -4, 2]} scale={[6, 3, 1]} />
        <Lightformer form="ring" intensity={2} color="#ffffff" position={[0, 5, -3]} scale={4} />
      </Environment>
      <ReactionRig {...props} />
    </Canvas>
  );
}
