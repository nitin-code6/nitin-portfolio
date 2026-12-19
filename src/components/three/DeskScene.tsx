'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Environment, Html, Lightformer, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { prefersReducedMotion, useWindowPointer } from './sceneInput';
import {
  Books, Hobbies, Keyboard, Lamp, Monitor, Mug, PhotoFrame, Plant, Room, ServerRack, WallCertificate
} from './DeskObjects';
import styles from './DeskScene.module.css';

// An object that lifts towards you, shows its label, and jumps to a section when clicked
function Hotspot({ label, target, labelAt, children }: {
  label: string;
  target: string;
  labelAt: [number, number, number];
  children: ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.position.y = THREE.MathUtils.damp(ref.current.position.y, hovered ? 0.09 : 0, 10, Math.min(delta, 0.05));
  });

  return (
    <group
      ref={ref}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        if (e.pointerType === 'mouse') setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        // Ignore the end of a drag or scroll
        if (e.delta < 6) document.getElementById(target)?.scrollIntoView();
      }}
    >
      {children}
      {hovered && (
        <Html position={labelAt} center style={{ pointerEvents: 'none' }}>
          <span className={styles.label}>{label}</span>
        </Html>
      )}
    </group>
  );
}

const LOOK = new THREE.Vector3(0, 1.75, 0);
const FOV = 28;

// Extra pixels keep small details clean, even on ordinary screens. Slow devices step down, but never to blurry.
const startingDpr = () => Math.min(2, Math.max(window.devicePixelRatio, 1.5));
const LOWEST_DPR = 1.25;

// Fits the desk to any canvas shape. Beside the text it sits right of centre; above the text it is centred.
function CameraRig({ still }: { still: boolean }) {
  const pointer = useWindowPointer();
  const view = useRef({ yaw: 0.42, pitch: 0.3, zoom: 1 });

  useFrame(({ camera, size }, delta) => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const beside = window.matchMedia('(min-aspect-ratio: 21/20)').matches;

    const progress = still ? 0 : THREE.MathUtils.clamp(window.scrollY / window.innerHeight, 0, 1);
    const px = still ? 0 : pointer.current.x;
    const py = still ? 0 : pointer.current.y;
    const step = Math.min(delta, 0.05);
    const v = view.current;
    v.yaw = THREE.MathUtils.damp(v.yaw, 0.42 - progress * 0.36 + px * 0.13, 3.5, step);
    v.pitch = THREE.MathUtils.damp(v.pitch, 0.3 - progress * 0.14 - py * 0.07, 3.5, step);
    v.zoom = THREE.MathUtils.damp(v.zoom, 1 - progress * 0.3, 3.5, step);

    const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const fitWidth = 10.9 / (beside ? 0.62 : 0.98) / (2 * half * aspect);
    const fitHeight = (beside ? 8.4 : 7.2) / (2 * half);
    const distance = Math.max(fitWidth, fitHeight) * v.zoom;

    cam.aspect = aspect;
    cam.position.set(
      LOOK.x + Math.sin(v.yaw) * Math.cos(v.pitch) * distance,
      LOOK.y + Math.sin(v.pitch) * distance,
      LOOK.z + Math.cos(v.yaw) * Math.cos(v.pitch) * distance
    );
    cam.lookAt(LOOK);
    if (beside) cam.setViewOffset(size.width, size.height, -size.width * 0.2, 0, size.width, size.height);
    else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  });

  return null;
}

// Nothing that casts a shadow moves much, so the shadow map is drawn once instead of every frame.
// This mounts with the textures loaded, so it is also the moment the scene is ready to show.
function Ready({ onReady }: { onReady: () => void }) {
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const map = gl.shadowMap;
    Object.assign(map, { autoUpdate: false, needsUpdate: true });
    invalidate();
    onReady();
    return () => {
      Object.assign(map, { autoUpdate: true });
    };
  }, [gl, invalidate, onReady]);
  return null;
}

export default function DeskScene({ active, onReady }: { active: boolean; onReady: () => void }) {
  const [still] = useState(prefersReducedMotion);
  const [dpr, setDpr] = useState(startingDpr);

  return (
    <Canvas
      shadows
      dpr={dpr}
      camera={{ fov: FOV, near: 1, far: 90, position: [6, 6, 18] }}
      frameloop={!active ? 'never' : still ? 'demand' : 'always'}
      gl={{ antialias: true, alpha: true, toneMappingExposure: 1.12 }}
      style={{ position: 'absolute', inset: 0, touchAction: 'pan-y' }}
    >
      <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(LOWEST_DPR, d - 0.25))} />
      <CameraRig still={still} />

      {/* Daylight from the right, the lamp for warmth, plus studio panels for believable reflections */}
      <ambientLight intensity={0.9} />
      <spotLight
        position={[-3.1, 5.6, 2.6]}
        angle={0.95}
        penumbra={0.75}
        decay={1.1}
        intensity={34}
        color="#fff0dc"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <pointLight position={[-2.8, 2.7, 0.1]} intensity={4} distance={5} color="#ffcb91" />
      <directionalLight position={[6, 5, 8]} intensity={1.9} color="#ffffff" />
      <Environment resolution={128} frames={1} environmentIntensity={1.35}>
        <Lightformer intensity={2.2} position={[0, 5, 4]} scale={[9, 3, 1]} color="#fff0dc" />
        <Lightformer intensity={1.6} position={[7, 2, 2]} scale={[3, 6, 1]} color="#c3cff5" />
        <Lightformer intensity={1.8} position={[-7, 2, 2]} scale={[3, 6, 1]} color="#ffbf73" />
      </Environment>

      <Room />
      <Hotspot label="My projects" target="projects" labelAt={[-0.35, 3.5, -0.6]}>
        <Monitor animate={!still} />
      </Hotspot>
      <Hotspot label="About me" target="about" labelAt={[-3.15, 2.2, 0.35]}>
        <PhotoFrame animate={!still} />
      </Hotspot>
      <Hotspot label="How the systems work" target="system-design" labelAt={[3.2, 3.3, -0.4]}>
        <ServerRack animate={!still} />
      </Hotspot>
      <Hotspot label="What I work with" target="skills" labelAt={[1.8, 1.95, 0.95]}>
        <Books />
      </Hotspot>
      <Hotspot label="Experience and certificates" target="experience" labelAt={[3.1, 5.2, -1.8]}>
        <WallCertificate />
      </Hotspot>
      <Keyboard />
      <Hobbies />
      <Mug />
      <Plant />
      <Lamp />
      <Ready onReady={onReady} />
    </Canvas>
  );
}
