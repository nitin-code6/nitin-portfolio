import { useMemo } from 'react';
import { useLoader } from '@react-three/fiber';
import * as THREE from 'three';

/* ---------- pictures ---------- */

const flip = (loader: THREE.ImageBitmapLoader) => loader.setOptions({ imageOrientation: 'flipY' });

// Pictures decoded off the main thread, leaving only a quick copy to the graphics card. Each one gets
// its own colour space (React Three Fiber only sets the first) and anisotropy, for detail at an angle.
export function usePictures(urls: string[]) {
  const bitmaps = useLoader(THREE.ImageBitmapLoader, urls, flip);
  return useMemo(
    () =>
      bitmaps.map((bitmap) => {
        const texture = new THREE.Texture(bitmap);
        texture.flipY = false;
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 16;
        texture.needsUpdate = true;
        return texture;
      }),
    [bitmaps]
  );
}

/* ---------- reflections ---------- */

const SIZE = 64;
const LEVELS = 4;

// Three studio panels, blurred into the map that metal and glaze reflect. Three.js can build this in the
// browser, but its shaders froze the page for half a second, so the finished map is stored instead.
// Values are half floats: for each cube face, each level from sharp to soft, all reds, greens, then blues.
// They are saved as differences from the previous value, high bytes first, which gzips to a fraction.
// The blur levels belong to Three.js 0.187's PMREMGenerator: after a major upgrade, bake them again.
async function loadReflections() {
  const response = await fetch('/desk/reflections.bin');
  if (!response.ok || !response.body) throw new Error('Reflections did not load');
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  const half = bytes.length / 2;
  const opaque = THREE.DataUtils.toHalfFloat(1);

  let read = 0;
  let value = 0;
  const faces = Array.from({ length: 6 }, () => {
    const mipmaps = Array.from({ length: LEVELS }, (_, level) => {
      const size = SIZE >> level;
      const data = new Uint16Array(size * size * 4).fill(opaque);
      for (let channel = 0; channel < 3; channel++) {
        for (let i = channel; i < data.length; i += 4) {
          value = (value + (bytes[read] << 8) + bytes[half + read]) & 0xffff;
          data[i] = value;
          read++;
        }
      }
      return { data, width: size, height: size };
    });
    return { mipmaps, width: SIZE, height: SIZE };
  });

  // Not really compressed, but this is the Three.js type for a cube that brings its own blur levels
  const texture = new THREE.CompressedCubeTexture(
    faces as unknown as THREE.CompressedTexture[],
    THREE.RGBAFormat as unknown as THREE.CompressedPixelFormat,
    THREE.HalfFloatType
  );
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  Object.assign(texture, { isPMREMTexture: true });
  texture.needsUpdate = true;
  return texture;
}

let reflections: Promise<THREE.CompressedCubeTexture> | undefined;
export const getReflections = () => (reflections ??= loadReflections());
