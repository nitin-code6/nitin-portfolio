'use client';
import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { prefersReducedMotion, useWindowPointer } from './sceneInput';

type Shape = 'box' | 'ico' | 'octa';

interface Orbit {
  radius: number;
  tilt: [number, number, number];
  speed: number;
  color: string;
  nodes: { shape: Shape; size: number }[];
}

// Three gyroscope-style orbits around the portrait, each carrying service nodes
const ORBITS: Orbit[] = [
  {
    radius: 1.12,
    tilt: [1.15, 0.25, 0],
    speed: 0.22,
    color: '#e8a33d',
    nodes: [{ shape: 'box', size: 0.13 }, { shape: 'octa', size: 0.09 }, { shape: 'ico', size: 0.08 }]
  },
  {
    radius: 1.24,
    tilt: [1.2, -0.75, 0],
    speed: -0.17,
    color: '#b9b6ad',
    nodes: [{ shape: 'ico', size: 0.12 }, { shape: 'box', size: 0.09 }, { shape: 'octa', size: 0.08 }]
  },
  {
    radius: 1.28,
    tilt: [0.95, 0.95, 0],
    speed: 0.13,
    color: '#8b8d95',
    nodes: [{ shape: 'octa', size: 0.12 }, { shape: 'ico', size: 0.08 }]
  }
];

function NodeGeometry({ shape, size }: { shape: Shape; size: number }) {
  if (shape === 'box') return <boxGeometry args={[size, size, size]} />;
  if (shape === 'octa') return <octahedronGeometry args={[size]} />;
  return <icosahedronGeometry args={[size]} />;
}

function OrbitRing({ orbit }: { orbit: Orbit }) {
  const spinRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const spin = spinRef.current;
    if (!spin) return;
    const step = Math.min(delta, 0.05);
    spin.rotation.z += step * orbit.speed;
    for (const node of spin.children) {
      node.rotation.x += step * 0.5;
      node.rotation.y += step * 0.7;
    }
  });

  return (
    <group rotation={orbit.tilt}>
      <mesh>
        <torusGeometry args={[orbit.radius, 0.006, 8, 120]} />
        <meshBasicMaterial color={orbit.color} transparent opacity={0.38} />
      </mesh>
      <group ref={spinRef}>
        {orbit.nodes.map((node, i) => {
          const angle = (i / orbit.nodes.length) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(angle) * orbit.radius, Math.sin(angle) * orbit.radius, 0]}>
              <NodeGeometry shape={node.shape} size={node.size} />
              <meshStandardMaterial
                color={orbit.color}
                emissive={orbit.color}
                emissiveIntensity={0.18}
                roughness={0.35}
                metalness={0.35}
                flatShading
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

function Gyroscope() {
  const groupRef = useRef<THREE.Group>(null);
  const pointer = useWindowPointer();

  const dust = useMemo(() => {
    const count = 60;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = i * 2.39996;
      const radius = 0.9 + ((i * 17) % 60) / 100;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(angle) * radius;
      positions[i * 3 + 2] = ((i * 31) % 40) / 40 - 0.5;
    }
    return positions;
  }, []);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, pointer.current.x * 0.35, 2.5, delta);
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, -pointer.current.y * 0.25, 2.5, delta);
  });

  return (
    <group ref={groupRef}>
      {ORBITS.map((orbit) => <OrbitRing key={orbit.color} orbit={orbit} />)}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dust, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.018} color="#d8cdb8" transparent opacity={0.55} depthWrite={false} />
      </points>
    </group>
  );
}

export default function DistributedSystemScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 3.8], fov: 45 }}
      dpr={[1, 1.5]}
      frameloop={prefersReducedMotion() ? 'demand' : 'always'}
      gl={{ antialias: true, alpha: true }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 4, 5]} intensity={2} />
      <pointLight position={[-3, -2, 2]} intensity={6} color="#b9b6ad" />
      <Gyroscope />
    </Canvas>
  );
}
