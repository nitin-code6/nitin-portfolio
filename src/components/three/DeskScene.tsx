'use client';
import { use, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Html, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { getReflections } from './deskAssets';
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

const LOOK = new THREE.Vector3(0, 1.2, 0);
const FOV = 28;

// Extra pixels keep small details clean, even on ordinary screens. Slow devices step down, but never to blurry.
const startingDpr = () => Math.min(2, Math.max(window.devicePixelRatio, 1.5));
const LOWEST_DPR = 1.25;

// Fits the desk to any canvas shape, sitting low so it stands in front of the name
function CameraRig({ still }: { still: boolean }) {
  const pointer = useWindowPointer();
  const view = useRef({ yaw: 0.3, pitch: 0.26, zoom: 1 });

  useFrame(({ camera, size }, delta) => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const landscape = window.matchMedia('(min-aspect-ratio: 21/20)').matches;

    const progress = still ? 0 : THREE.MathUtils.clamp(window.scrollY / window.innerHeight, 0, 1);
    const px = still ? 0 : pointer.current.x;
    const py = still ? 0 : pointer.current.y;
    const step = Math.min(delta, 0.05);
    const v = view.current;
    v.yaw = THREE.MathUtils.damp(v.yaw, 0.3 - progress * 0.24 + px * 0.13, 3.5, step);
    v.pitch = THREE.MathUtils.damp(v.pitch, 0.26 - progress * 0.1 - py * 0.06, 3.5, step);
    v.zoom = THREE.MathUtils.damp(v.zoom, 1 - progress * 0.18, 3.5, step);

    const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const fitWidth = 10.6 / (landscape ? 0.78 : 1) / (2 * half * aspect);
    const fitHeight = 6.3 / (2 * half);
    const distance = Math.max(fitWidth, fitHeight) * v.zoom;

    cam.aspect = aspect;
    cam.position.set(
      LOOK.x + Math.sin(v.yaw) * Math.cos(v.pitch) * distance,
      LOOK.y + Math.sin(v.pitch) * distance,
      LOOK.z + Math.cos(v.yaw) * Math.cos(v.pitch) * distance
    );
    cam.lookAt(LOOK);
    cam.updateProjectionMatrix();
  });

  return null;
}

function Reflections() {
  const scene = useThree((s) => s.scene);
  const environment = use(getReflections());
  useLayoutEffect(() => {
    Object.assign(scene, { environment, environmentIntensity: 1.35 });
  }, [scene, environment]);
  return null;
}

const nextFrame = () => new Promise(requestAnimationFrame);

// Waits, without blocking the page, until the graphics card has finished everything sent so far
async function cardIsFree(gl: THREE.WebGLRenderer) {
  const context = gl.getContext() as WebGL2RenderingContext;
  const fence = context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE, 0);
  context.flush();
  do await nextFrame();
  while (fence && !context.isContextLost() && context.getSyncParameter(fence, context.SYNC_STATUS) !== context.SIGNALED);
  context.deleteSync(fence);
}

// Hands the page back to the visitor whenever a stretch of work has used up its share of a frame
function pacer(gl: THREE.WebGLRenderer, budget = 6) {
  let started = performance.now();
  return async () => {
    if (performance.now() - started < budget) return;
    await cardIsFree(gl);
    started = performance.now();
  };
}

// Building the scene in one go froze the page for seconds, so it is prepared piece by piece behind the
// still picture: materials compile in the background, pictures upload, then each object is drawn once.
// Nothing that casts a shadow moves much, so the shadow map is drawn once instead of every frame.
function WarmUp({ onWarm }: { onWarm: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    const map = gl.shadowMap;
    Object.assign(map, { autoUpdate: false, needsUpdate: false });
    const meshes: THREE.Mesh[] = [];
    let cancelled = false;

    const warm = async () => {
      const pause = pacer(gl);
      await nextFrame();

      const pictures = new Set<THREE.Texture>();
      scene.traverse((o) => {
        for (const picture of (o.userData.pictures as THREE.Texture[] | undefined) ?? []) pictures.add(picture);
        if (!(o instanceof THREE.Mesh)) return;
        meshes.push(o);
        if (o.material.map) pictures.add(o.material.map);
      });

      const compiling: Promise<unknown>[] = [];
      for (const mesh of meshes) {
        if (cancelled) return;
        compiling.push(gl.compileAsync(mesh, camera, scene));
        await pause();
      }
      await Promise.all(compiling);

      for (const picture of pictures) {
        await cardIsFree(gl);
        if (cancelled) return;
        gl.initTexture(picture);
      }

      await cardIsFree(gl);
      for (const mesh of meshes) mesh.visible = false;
      for (const mesh of meshes) {
        if (cancelled) return;
        mesh.visible = true;
        gl.render(scene, camera);
        mesh.visible = false;
        await pause();
      }
      for (const mesh of meshes) mesh.visible = true;
      await cardIsFree(gl);
      if (cancelled) return;
      Object.assign(map, { needsUpdate: true });
      onWarm();
    };
    // If any of this is unsupported, drawing normally still works, only less smoothly
    warm().catch(() => {
      if (cancelled) return;
      for (const mesh of meshes) mesh.visible = true;
      Object.assign(map, { needsUpdate: true });
      onWarm();
    });

    return () => {
      cancelled = true;
      for (const mesh of meshes) mesh.visible = true;
      Object.assign(map, { autoUpdate: true });
    };
  }, [gl, scene, camera, onWarm]);
  return null;
}

export default function DeskScene({ active, onReady }: { active: boolean; onReady: () => void }) {
  const [still] = useState(prefersReducedMotion);
  const [dpr, setDpr] = useState(startingDpr);
  const [warm, setWarm] = useState(false);
  const onWarm = useCallback(() => setWarm(true), []);

  // Two frames in, the first picture is on the canvas and can fade in
  useEffect(() => {
    if (warm) void nextFrame().then(nextFrame).then(onReady);
  }, [warm, onReady]);

  return (
    <Canvas
      // Three.js turns the default soft type into this one on the first draw, which would undo the warm-up
      shadows="percentage"
      dpr={dpr}
      camera={{ fov: FOV, near: 1, far: 90, position: [6, 6, 18] }}
      frameloop={!active || !warm ? 'never' : still ? 'demand' : 'always'}
      gl={{ antialias: true, alpha: true, toneMappingExposure: 1.12 }}
      style={{ position: 'absolute', inset: 0, touchAction: 'pan-y' }}
    >
      <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(LOWEST_DPR, d - 0.25))} />
      <CameraRig still={still} />

      {/* Daylight from the right, the lamp for warmth, plus stored studio reflections */}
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
      <Reflections />

      <Room />
      <Hotspot label="My projects" target="projects" labelAt={[-0.35, 3.5, -0.6]}>
        <Monitor animate={!still} />
      </Hotspot>
      <Hotspot label="About me" target="about" labelAt={[-3.15, 2.2, 0.35]}>
        <PhotoFrame animate={!still} />
      </Hotspot>
      <Hotspot label="How the systems work" target="system-design" labelAt={[3.2, 1.1, 0.5]}>
        <ServerRack animate={!still} />
      </Hotspot>
      <Hotspot label="What I work with" target="skills" labelAt={[1.8, 1.95, 0.95]}>
        <Books />
      </Hotspot>
      <Hotspot label="Experience and certificates" target="experience" labelAt={[3.2, 3.8, -0.4]}>
        <WallCertificate />
      </Hotspot>
      <Keyboard />
      <Hobbies />
      <Mug />
      <Plant />
      <Lamp />
      <WarmUp onWarm={onWarm} />
    </Canvas>
  );
}
