'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { photos } from '@/data/photos';

const AMBER = '#e8a33d';

// Let Next resize the textures, so phones don't download full-size images
const sized = (src: string, width: number) => `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`;

// Close-ups of the real apps, cropped so the interface stays readable at desk size
const SCREENS = ['rentora', 'supportdesk', 'reelfinder', 'autoapply'].map((id) => `/desk/${id}.webp`);

const screenUrls = () => (window.innerWidth < 700 ? SCREENS.map((src) => sized(src, 1080)) : SCREENS);

/* ---------- pictures ---------- */

// Every picture needs its colour space set here. React Three Fiber only does it for the first one a
// material shows, so pictures swapped in later came out pale. Anisotropy keeps detail at an angle.
function prepare(textures: THREE.Texture | THREE.Texture[]) {
  for (const texture of [textures].flat()) {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 16;
    texture.needsUpdate = true;
  }
}

// Sample a slightly larger mipmap than the default, which is tuned soft
function crisp(shader: { fragmentShader: string }) {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <map_fragment>',
    'diffuseColor *= texture2D( map, vMapUv, -0.75 );'
  );
}

// Photos and screens show their own colours. Lit like paper, the desk lamp bleaches them to white.
function Picture({ map, size, z }: { map: THREE.Texture; size: [number, number]; z: number }) {
  return (
    <mesh position={[0, 0, z]}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={map} toneMapped={false} onBeforeCompile={crisp} />
    </mesh>
  );
}

/* ---------- procedural textures ---------- */

function makeCanvas(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

// Long, slightly wavy grain lines over a warm base
function woodTexture() {
  return makeCanvas(1024, 512, (ctx) => {
    ctx.fillStyle = '#c69a6b';
    ctx.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 190; i++) {
      const y = (i * 137.5) % 512;
      const shade = (i * 53) % 100;
      ctx.strokeStyle =
        shade > 50 ? `rgba(110, 68, 34, ${0.08 + shade / 700})` : `rgba(240, 208, 168, ${0.05 + shade / 900})`;
      ctx.lineWidth = 0.6 + (i % 5) * 0.55;
      ctx.beginPath();
      for (let x = 0; x <= 1024; x += 32) {
        ctx.lineTo(x, y + Math.sin(x * 0.006 + i) * 7 + Math.sin(x * 0.021 + i * 2) * 2);
      }
      ctx.stroke();
    }
  });
}

function spineTexture(label: string, background: string, color: string) {
  return makeCanvas(512, 96, (ctx) => {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, 512, 96);
    ctx.fillStyle = color;
    ctx.fillRect(22, 0, 7, 96);
    ctx.fillRect(483, 0, 7, 96);
    ctx.font = '700 46px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 256, 50);
  });
}

/* ---------- objects ---------- */

export function Monitor({ animate }: { animate: boolean }) {
  const [urls] = useState(screenUrls);
  const screens = useTexture(urls, prepare);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!animate) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % SCREENS.length), 4500);
    return () => clearInterval(timer);
  }, [animate]);

  return (
    <group position={[-0.35, 0, -0.75]}>
      <RoundedBox args={[1.5, 0.07, 0.85]} radius={0.03} position={[0, 0.035, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#8d8f96" metalness={0.9} roughness={0.32} />
      </RoundedBox>
      <RoundedBox args={[0.26, 1.1, 0.1]} radius={0.04} position={[0, 0.55, -0.2]} castShadow>
        <meshStandardMaterial color="#8d8f96" metalness={0.9} roughness={0.32} />
      </RoundedBox>
      <group position={[0, 1.95, 0]}>
        <RoundedBox args={[3.9, 2.5, 0.14]} radius={0.06} smoothness={5} castShadow>
          <meshStandardMaterial color="#0d0f14" metalness={0.5} roughness={0.4} />
        </RoundedBox>
        <Picture map={screens[index]} size={[3.76, 2.35]} z={0.0725} />
      </group>
      <pointLight position={[0, 1.8, 1]} intensity={3.2} distance={5} color="#cfdcff" />
    </group>
  );
}

export function Keyboard() {
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const color = new THREE.Color();
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 14; col++) {
        const i = row * 14 + col;
        mesh.setMatrixAt(i, m.makeTranslation(-1.04 + col * 0.16, 0.12, -0.32 + row * 0.16));
        mesh.setColorAt(i, color.set(i === 0 || i === 41 ? AMBER : (row + col) % 7 === 0 ? '#57595f' : '#3a3c42'));
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  return (
    <group position={[-0.45, 0, 0.95]}>
      <RoundedBox args={[2.4, 0.12, 0.95]} radius={0.05} position={[0, 0.06, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#202126" metalness={0.5} roughness={0.45} />
      </RoundedBox>
      <instancedMesh ref={ref} args={[undefined, undefined, 70]} castShadow>
        <boxGeometry args={[0.135, 0.07, 0.135]} />
        <meshStandardMaterial roughness={0.55} />
      </instancedMesh>
      <mesh position={[1.72, 0.07, 0.08]} scale={[0.19, 0.1, 0.29]} castShadow>
        <sphereGeometry args={[1, 28, 18]} />
        <meshStandardMaterial color="#2a2c31" roughness={0.35} metalness={0.2} />
      </mesh>
    </group>
  );
}

const PHOTO_SECONDS = 5;

// Every few seconds the frame spins once, and the photo changes while its back is turned
export function PhotoFrame({ animate }: { animate: boolean }) {
  const textures = useTexture(photos.map((p) => sized(p.src, 1080)), prepare);
  const [index, setIndex] = useState(0);
  const spinner = useRef<THREE.Group>(null);
  const spin = useRef({ waited: 0, progress: 0, swapped: false });

  useFrame((_, delta) => {
    if (!animate || !spinner.current) return;
    const s = spin.current;
    const step = Math.min(delta, 0.05);
    s.waited += step;
    if (s.waited < PHOTO_SECONDS) return;
    s.progress = Math.min(1, s.progress + step / 1.3);
    if (!s.swapped && s.progress >= 0.5) {
      s.swapped = true;
      setIndex((i) => (i + 1) % photos.length);
    }
    spinner.current.rotation.y = THREE.MathUtils.smootherstep(s.progress, 0, 1) * Math.PI * 2;
    if (s.progress === 1) spin.current = { waited: 0, progress: 0, swapped: false };
  });

  return (
    <group position={[-3.15, 0, 0.35]} rotation={[0, 0.36, 0]}>
      <group ref={spinner}>
        <group position={[0, 0.96, 0]} rotation={[-0.12, 0, 0]}>
          <RoundedBox args={[1.5, 1.86, 0.1]} radius={0.04} castShadow>
            <meshStandardMaterial color="#c9954a" metalness={0.75} roughness={0.3} />
          </RoundedBox>
          <Picture map={textures[index]} size={[1.34, 1.675]} z={0.052} />
        </group>
      </group>
    </group>
  );
}

const BLADES = 6;
const LEDS = 8;
const LED_ON = new THREE.Color(AMBER).multiplyScalar(2.4);
const LED_OFF = new THREE.Color('#3a2c17');

function paintLeds(mesh: THREE.InstancedMesh, time: number) {
  const mix = new THREE.Color();
  for (let i = 0; i < BLADES * LEDS; i++) {
    const wave = Math.sin(time * 3 - Math.floor(i / LEDS) * 0.9 + (i % LEDS) * 0.55);
    mesh.setColorAt(i, mix.lerpColors(LED_OFF, LED_ON, THREE.MathUtils.smoothstep(wave, 0.1, 0.95)));
  }
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
}

// The rack is a queue: lights travel through the blades like submissions through CodeArena
export function ServerRack({ animate }: { animate: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    for (let i = 0; i < BLADES * LEDS; i++) {
      mesh.setMatrixAt(
        i,
        m.makeTranslation(-0.42 + (i % LEDS) * 0.085, 0.4 + Math.floor(i / LEDS) * 0.42, 0.735)
      );
    }
    mesh.instanceMatrix.needsUpdate = true;
    paintLeds(mesh, 0);
  }, []);

  useFrame(({ clock }) => {
    if (animate && ref.current) paintLeds(ref.current, clock.elapsedTime);
  });

  return (
    <group position={[3.2, 0, -0.6]} rotation={[0, -0.26, 0]}>
      <RoundedBox args={[1.5, 2.95, 1.4]} radius={0.06} position={[0, 1.475, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#33415e" metalness={0.5} roughness={0.42} />
      </RoundedBox>
      {Array.from({ length: BLADES }, (_, i) => (
        <group key={i} position={[0, 0.4 + i * 0.42, 0.7]}>
          <RoundedBox args={[1.32, 0.34, 0.05]} radius={0.02} castShadow>
            <meshStandardMaterial color="#7183a6" metalness={0.5} roughness={0.36} />
          </RoundedBox>
          <mesh position={[0.43, 0, 0.03]}>
            <boxGeometry args={[0.3, 0.2, 0.02]} />
            <meshStandardMaterial color="#111215" roughness={0.9} />
          </mesh>
        </group>
      ))}
      <instancedMesh ref={ref} args={[undefined, undefined, BLADES * LEDS]}>
        <boxGeometry args={[0.045, 0.045, 0.02]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

const BOOKS = [
  { label: 'APPLIED AI', bg: '#29435c', fg: '#e9dcc0', size: [1.75, 0.27, 1.15], turn: 0.06, y: 0.135 },
  { label: 'SYSTEM DESIGN', bg: '#8c3b2a', fg: '#f3e3c3', size: [1.6, 0.23, 1.08], turn: -0.09, y: 0.385 },
  { label: 'DSA', bg: '#2f3034', fg: AMBER, size: [1.5, 0.25, 1.0], turn: 0.13, y: 0.625 }
];

export function Books() {
  const spines = useMemo(() => BOOKS.map((b) => spineTexture(b.label, b.bg, b.fg)), []);
  return (
    <group position={[1.8, 0, 0.95]}>
      {BOOKS.map((book, i) => {
        const [w, h, d] = book.size;
        return (
          <group key={book.label} position={[0, book.y, 0]} rotation={[0, book.turn, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial color={book.bg} roughness={0.65} />
            </mesh>
            {/* Pages, showing at the open edge */}
            <mesh position={[0.02, 0, -0.01]}>
              <boxGeometry args={[w, h * 0.78, d]} />
              <meshStandardMaterial color="#e8dfcb" roughness={0.95} />
            </mesh>
            <mesh position={[0, 0, d / 2 + 0.004]}>
              <planeGeometry args={[w, h]} />
              <meshStandardMaterial map={spines[i]} roughness={0.6} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

const profile = (points: [number, number][]) => points.map(([x, y]) => new THREE.Vector2(x, y));

const KING = profile([[0, 0], [0.2, 0], [0.2, 0.05], [0.16, 0.09], [0.17, 0.13], [0.1, 0.2], [0.075, 0.42], [0.14, 0.46], [0.08, 0.5], [0.13, 0.66], [0.06, 0.7], [0, 0.71]]);
const PAWN = profile([[0, 0], [0.15, 0], [0.15, 0.04], [0.11, 0.08], [0.06, 0.2], [0.1, 0.23], [0.05, 0.26], [0.09, 0.32], [0.1, 0.37], [0.07, 0.43], [0, 0.46]]);
const MUG = profile([[0, 0], [0.24, 0], [0.26, 0.03], [0.26, 0.55], [0.225, 0.55], [0.22, 0.08], [0, 0.08]]);
const SHADE = profile([[0.09, 0.34], [0.14, 0.32], [0.42, 0], [0.39, 0], [0.12, 0.28], [0.09, 0.3]]);

// Chess and cricket, as listed on Nitin's GitHub profile
export function Hobbies() {
  return (
    <group>
      <group position={[1.62, 0.75, 0.88]}>
        <mesh castShadow>
          <latheGeometry args={[KING, 36]} />
          <meshPhysicalMaterial color="#efe3cc" roughness={0.28} clearcoat={0.7} />
        </mesh>
        <mesh position={[0, 0.78, 0]}>
          <boxGeometry args={[0.035, 0.14, 0.035]} />
          <meshStandardMaterial color="#efe3cc" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.79, 0]}>
          <boxGeometry args={[0.11, 0.035, 0.035]} />
          <meshStandardMaterial color="#efe3cc" roughness={0.3} />
        </mesh>
      </group>
      <mesh position={[2.12, 0.75, 1.02]} castShadow>
        <latheGeometry args={[PAWN, 32]} />
        <meshPhysicalMaterial color="#1d1d20" roughness={0.22} clearcoat={0.9} />
      </mesh>
      <group position={[3.15, 0.21, 1.35]} rotation={[0.5, 0.2, 0.5]}>
        <mesh castShadow>
          <sphereGeometry args={[0.21, 40, 28]} />
          <meshPhysicalMaterial color="#96231f" roughness={0.36} clearcoat={0.6} />
        </mesh>
        {[-0.022, 0, 0.022].map((z) => (
          <mesh key={z} position={[0, 0, z]}>
            <torusGeometry args={[0.21, 0.005, 6, 64]} />
            <meshStandardMaterial color="#f0e6d2" roughness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function Mug() {
  return (
    <group position={[-2.15, 0, 1.4]}>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[MUG, 40]} />
        <meshPhysicalMaterial color={AMBER} roughness={0.3} clearcoat={0.5} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.46, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.222, 32]} />
        <meshStandardMaterial color="#2a150a" roughness={0.15} />
      </mesh>
      <mesh position={[-0.28, 0.29, 0]} castShadow>
        <torusGeometry args={[0.14, 0.035, 12, 32]} />
        <meshPhysicalMaterial color={AMBER} roughness={0.3} clearcoat={0.5} />
      </mesh>
    </group>
  );
}

type Point = [number, number, number];
const BASE: Point = [-3.6, 0.05, -0.95];
const ELBOW: Point = [-4.0, 2.1, -0.75];
const HEAD: Point = [-2.85, 3.15, -0.3];

function Rod({ from, to }: { from: Point; to: Point }) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    return {
      position: a.clone().add(b).multiplyScalar(0.5),
      length: dir.length(),
      quaternion: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())
    };
  }, [from, to]);
  return (
    <mesh position={position} quaternion={quaternion} castShadow>
      <cylinderGeometry args={[0.035, 0.035, length, 14]} />
      <meshStandardMaterial color="#b98a45" metalness={0.9} roughness={0.25} />
    </mesh>
  );
}

export function Lamp() {
  return (
    <group>
      <mesh position={[-3.6, 0.04, -0.95]} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.45, 0.08, 40]} />
        <meshStandardMaterial color="#b98a45" metalness={0.9} roughness={0.25} />
      </mesh>
      <Rod from={BASE} to={ELBOW} />
      <Rod from={ELBOW} to={HEAD} />
      <mesh position={ELBOW}>
        <sphereGeometry args={[0.07, 20, 14]} />
        <meshStandardMaterial color="#b98a45" metalness={0.9} roughness={0.25} />
      </mesh>
      <group position={HEAD} rotation={[0.18, 0, 0.28]}>
        <mesh position={[0, -0.24, 0]}>
          <latheGeometry args={[SHADE, 40]} />
          <meshStandardMaterial color="#c9954a" metalness={0.8} roughness={0.3} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <sphereGeometry args={[0.12, 20, 14]} />
          <meshBasicMaterial color={[3, 2.1, 1.1]} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

export function WallCertificate() {
  const certificate = useTexture('/certificates/nptel-algorithms-and-analysis.jpg', prepare);
  return (
    <group position={[3.1, 4.14, -1.88]}>
      <RoundedBox args={[2.4, 1.75, 0.08]} radius={0.03} castShadow>
        <meshStandardMaterial color="#c9954a" metalness={0.7} roughness={0.32} />
      </RoundedBox>
      <Picture map={certificate} size={[2.24, 1.585]} z={0.043} />
    </group>
  );
}

const LEAVES = Array.from({ length: 11 }, (_, i) => ({
  angle: i * 2.39996,
  lean: 0.3 + (i % 4) * 0.2,
  length: 0.42 + ((i * 7) % 5) * 0.06
}));

export function Plant() {
  return (
    <group position={[-2.75, 0, -1.2]}>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.22, 0.4, 32]} />
        <meshStandardMaterial color="#d8cfbd" roughness={0.8} />
      </mesh>
      {LEAVES.map((leaf, i) => (
        <group key={i} position={[0, 0.38, 0]} rotation={[0, leaf.angle, 0]}>
          <group rotation={[leaf.lean, 0, 0]}>
            <mesh position={[0, leaf.length, 0]} scale={[0.1, leaf.length, 0.025]} castShadow>
              <sphereGeometry args={[1, 14, 10]} />
              <meshStandardMaterial color={i % 3 ? '#3f6b48' : '#5a8a57'} roughness={0.6} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

export function Room() {
  const wood = useMemo(() => woodTexture(), []);
  return (
    <group>
      <RoundedBox args={[9.4, 0.24, 4.3]} radius={0.07} position={[0, -0.12, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={wood} roughness={0.48} metalness={0.05} />
      </RoundedBox>
      <RoundedBox args={[9.4, 5.5, 0.2]} radius={0.07} position={[0, 2.45, -2.05]} receiveShadow>
        <meshStandardMaterial color="#4a72cf" roughness={0.92} />
      </RoundedBox>
      <RoundedBox args={[3.6, 0.02, 1.4]} radius={0.01} position={[-0.1, 0.01, 0.95]} receiveShadow>
        <meshStandardMaterial color="#1c2f57" roughness={0.95} />
      </RoundedBox>
    </group>
  );
}
