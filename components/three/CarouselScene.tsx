"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { shortestAngle, type DragState } from "@/lib/drag";
import { CrystalModel, FlipperModel, ToriiModel, UfoModel } from "./models";

const COUNT = 4;
const STEP = (Math.PI * 2) / COUNT;
const RING_RADIUS = 2.35;

type SceneProps = {
  dragRef: RefObject<DragState>;
  selectedIndex: number;
  selectionNonce: number;
  onActiveChange: (index: number) => void;
  active: boolean;
  reduced: boolean;
};

function mod(n: number) {
  return ((n % COUNT) + COUNT) % COUNT;
}

const ITEMS = [
  { id: "kristall", Model: CrystalModel, x: 0, color: "#9fe7ff" },
  { id: "torii", Model: ToriiModel, x: 0, color: "#ff7a3d" },
  { id: "flipper", Model: FlipperModel, x: 0, color: "#ffd447" },
  { id: "ufo", Model: UfoModel, x: 0, color: "#fff3e2" },
] as const;

const EDGE_DOTS = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2;
  return {
    x: Math.cos(a) * 2.98,
    z: Math.sin(a) * 2.98,
    color: i % 3 === 0 ? "#ffd447" : i % 3 === 1 ? "#9fe7ff" : "#fff3e2",
  };
});

function CarouselRig({
  dragRef,
  selectedIndex,
  selectionNonce,
  onActiveChange,
  reduced,
}: SceneProps) {
  const { camera, size } = useThree();
  const ring = useRef<THREE.Group>(null);
  const items = useRef<Array<THREE.Group | null>>([]);

  const rotation = useRef(0);
  const velocity = useRef(0);
  const snap = useRef({ target: 0, active: true });
  const lastReported = useRef(0);
  const selectedRef = useRef(selectedIndex);
  selectedRef.current = selectedIndex;
  const notifyRef = useRef(onActiveChange);
  notifyRef.current = onActiveChange;

  const positions = useMemo(
    () =>
      ITEMS.map((_, i) => {
        const angle = i * STEP;
        return [Math.sin(angle) * RING_RADIUS, 0.06, Math.cos(angle) * RING_RADIUS] as [
          number,
          number,
          number,
        ];
      }),
    [],
  );

  useLayoutEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    if (aspect < 0.9) {
      camera.position.set(0, 2.55, 9.3);
    } else if (aspect < 1.15) {
      camera.position.set(0, 2.15, 8.3);
    } else {
      camera.position.set(0, 2.0, 7.8);
    }
    camera.lookAt(0, 1.22, 0);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  // Auswahl über Buttons, Tastatur oder Namen: immer der kürzeste Weg von jetzt aus.
  useEffect(() => {
    const desired = -selectedRef.current * STEP;
    const target = rotation.current + shortestAngle(rotation.current, desired);
    snap.current = { target, active: true };
    velocity.current = 0;
    lastReported.current = selectedRef.current;
  }, [selectionNonce]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const d = dragRef.current;

    const report = (idx: number) => {
      if (idx !== lastReported.current) {
        lastReported.current = idx;
        notifyRef.current(idx);
      }
    };

    if (!d.active && d.cancelled) {
      d.cancelled = false;
      velocity.current = 0;
      const idx = mod(Math.round(-rotation.current / STEP));
      const desired = -idx * STEP;
      snap.current = {
        target: rotation.current + shortestAngle(rotation.current, desired),
        active: true,
      };
      report(idx);
    }

    if (d.active) {
      snap.current.active = false;
      if (d.pendingX !== 0) {
        const dx = d.pendingX;
        d.pendingX = 0;
        d.pendingY = 0;
        const dRot = -dx * 0.0064;
        rotation.current += dRot;
        const now = performance.now();
        const stepSeconds = Math.max(8, now - d.lastT) / 1000;
        velocity.current = THREE.MathUtils.lerp(velocity.current, dRot / stepSeconds, 0.35);
        d.lastT = now;
      }
      report(mod(Math.round(-rotation.current / STEP)));
    } else if (snap.current.active) {
      rotation.current = THREE.MathUtils.damp(rotation.current, snap.current.target, 7, dt);
      if (Math.abs(rotation.current - snap.current.target) < 0.002) {
        rotation.current = snap.current.target;
        snap.current.active = false;
        velocity.current = 0;
      }
    } else {
      rotation.current += velocity.current * dt;
      if (reduced) velocity.current = 0;
      else velocity.current *= Math.exp(-1.45 * dt);

      const speed = Math.abs(velocity.current);
      const idx = mod(Math.round(-rotation.current / STEP));

      if (speed === 0) {
        report(idx);
      } else if (speed < 0.06) {
        const desired = -idx * STEP;
        const target = rotation.current + shortestAngle(rotation.current, desired);
        snap.current = { target, active: true };
        velocity.current = 0;
        report(idx);
      } else {
        report(idx);
      }
    }

    if (ring.current) ring.current.rotation.y = rotation.current;

    items.current.forEach((item, i) => {
      if (!item) return;
      const isActive = i === lastReported.current;
      const targetScale = isActive ? 1 : 0.8;
      const nextScale = THREE.MathUtils.damp(item.scale.x, targetScale, 6, dt);
      item.scale.setScalar(nextScale);
      item.position.y =
        0.06 + (isActive && !reduced ? Math.sin(t * 1.6 + i * 1.3) * 0.05 : 0);
    });
  });

  return (
    <>
      {/* Drehscheibe */}
      <mesh position={[0, -0.07, 0]}>
        <cylinderGeometry args={[3.16, 3.16, 0.14, 72]} />
        <meshStandardMaterial color="#5474ff" roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.012, 0]}>
        <cylinderGeometry args={[2.82, 2.82, 0.03, 72]} />
        <meshStandardMaterial color="#3658ff" roughness={0.46} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.16, 0.035, 10, 96]} />
        <meshStandardMaterial
          color="#d7e5ff"
          emissive="#a9c5ff"
          emissiveIntensity={0.35}
          roughness={0.3}
          metalness={0.3}
        />
      </mesh>
      {EDGE_DOTS.map((dot, i) => (
        <mesh key={i} position={[dot.x, 0.04, dot.z]}>
          <sphereGeometry args={[0.06, 14, 12]} />
          <meshStandardMaterial
            color={dot.color}
            emissive={dot.color}
            emissiveIntensity={1.1}
            roughness={0.3}
          />
        </mesh>
      ))}

      {/* Modelle auf dem Ring */}
      <group ref={ring}>
        {ITEMS.map(({ id, Model }, i) => (
          <group
            key={id}
            ref={(node) => {
              items.current[i] = node;
            }}
            position={positions[i]}
            rotation={[0, i * STEP, 0]}
          >
            <Model />
          </group>
        ))}
      </group>
    </>
  );
}

export default function CarouselScene(props: SceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 2.0, 7.8], fov: 36, near: 0.1, far: 80 }}
      dpr={[1, 1.65]}
      frameloop={props.active ? "always" : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0 }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 7, 6]} intensity={2.8} color="#fff2de" />
      <directionalLight position={[-5, 2, -2]} intensity={1.2} color="#8fb0ff" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="circle" intensity={4} color="#fff4e2" position={[4, 4, 4]} scale={5} />
        <Lightformer form="rect" intensity={3} color="#ff9a4d" position={[-4, 1, 3]} scale={[5, 2, 1]} />
        <Lightformer form="rect" intensity={3.2} color="#3f6bff" position={[0, -4, 2]} scale={[6, 3, 1]} />
        <Lightformer form="ring" intensity={2} color="#ffffff" position={[0, 5, -3]} scale={4} />
      </Environment>
      <CarouselRig {...props} />
    </Canvas>
  );
}
