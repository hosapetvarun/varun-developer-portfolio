import * as THREE from 'three';

import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';

import {
  BUST_VERT,
  BUST_FRAG,
  LIGHT_VERT,
  LIGHT_FRAG,
  DUST_VERT,
  DUST_FRAG
} from './portraitShaders.js';

const MODEL_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261115_071021_742152ba-5554-4270-9dc5-286bcff36a1a.glb';

const N_DOTS = 66000;
const N_CANDIDATES = 330000;

const VOXEL_SIZE = 0.022;
const DEPTH_RADIUS = 0.03;

const P_SCALE = 2.8;
const P_OFFY = 0.68;

const VISOR_W = 0.215;
const VISOR_CLEARANCE = 0.028;

const CHIP_CENTER_X = 0.52;
const CHIP_CENTER_Y = 0.55;
const CHIP_CENTER_Z = -0.02;

const CHIP_WIDTH = 0.14;
const CHIP_HEIGHT = 0.08;

const CHIP_COLS = 10;
const CHIP_ROWS = 6;

const DOT_COLOR = 0xc9d4b8;
const TECH_COLOR = 0x7fa8a3;
const CREAM_COLOR = 0xf0e5c8;

const clamp = (value, min, max) =>
  Math.max(min, Math.min(max, value));

function sampleCandidates(mesh) {
  const source = mesh.geometry;

  const geometry = source.index
    ? source.toNonIndexed()
    : source.clone();

  if (!geometry.attributes.normal) {
    geometry.computeVertexNormals();
  }

  const temporary = new THREE.Mesh(geometry);

  const sampler =
    new MeshSurfaceSampler(temporary).build();

  const position = new THREE.Vector3();
  const normal = new THREE.Vector3();

  const candidates = new Array(N_CANDIDATES);

  for (let i = 0; i < N_CANDIDATES; i++) {
    sampler.sample(position, normal);

    candidates[i] = {
      x: position.x,
      y: position.y,
      z: position.z,

      nx: normal.x,
      ny: normal.y,
      nz: normal.z
    };
  }

  geometry.dispose();

  return candidates;
}

function buildFaceHeightMap(candidates) {
  const CELL = 0.01;
  const map = new Map();

  for (const candidate of candidates) {
    if (
      candidate.nz < 0.2 ||
      candidate.x < -0.32 ||
      candidate.x > 0.32 ||
      candidate.y < 0.2 ||
      candidate.y > 0.45
    ) {
      continue;
    }

    const key =
      `${Math.floor(candidate.x / CELL)},` +
      `${Math.floor(candidate.y / CELL)}`;

    const previous = map.get(key);

    if (
      previous === undefined ||
      previous < candidate.z
    ) {
      map.set(key, candidate.z);
    }
  }

  return (x, y) => {
    const gx = Math.floor(x / CELL);
    const gy = Math.floor(y / CELL);

    let maximum = -Infinity;

    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const value = map.get(
          `${gx + dx},${gy + dy}`
        );

        if (
          value !== undefined &&
          value > maximum
        ) {
          maximum = value;
        }
      }
    }

    return maximum === -Infinity
      ? 0
      : maximum;
  };
}

function buildVisor(candidates) {
  const faceHeight =
    buildFaceHeightMap(candidates);

  const W = VISOR_W;
  const clearance = VISOR_CLEARANCE;

  let frontFace = -Infinity;

  for (let x = -0.06; x <= 0.06; x += 0.01) {
    for (let y = 0.30; y <= 0.36; y += 0.01) {
      frontFace = Math.max(
        frontFace,
        faceHeight(x, y)
      );
    }
  }

  const front = frontFace + clearance;

  let wrap = 2.4;
  let minimumWrap = Infinity;

  for (let x = -W; x <= W; x += 0.01) {
    if (Math.abs(x) < 0.05) continue;

    const topY =
      0.378 - 0.022 * (x / W) ** 2;

    const lowerY =
      0.282 +
      0.032 * Math.exp(-((x / 0.034) ** 2)) +
      0.026 * (x / W) ** 4;

    let needed = -Infinity;

    for (
      let y = lowerY;
      y <= topY;
      y += 0.005
    ) {
      needed = Math.max(
        needed,
        faceHeight(x, y)
      );
    }

    minimumWrap = Math.min(
      minimumWrap,
      (
        front -
        needed -
        0.7 * clearance
      ) / (x * x)
    );
  }

  if (
    minimumWrap > 0 &&
    Number.isFinite(minimumWrap)
  ) {
    wrap = minimumWrap;
  }

  const dots = [];

  const add = (part, x, y, z) => {
    const nx = 2 * wrap * x;
    const length = Math.hypot(nx, 0, 1);

    dots.push({
      x,
      y,
      z,

      nx: nx / length,
      ny: 0,
      nz: 1 / length,

      part
    });
  };

  for (let i = 0; i < 950; i++) {
    const x =
      -W + Math.random() * 2 * W;

    const topY =
      0.378 - 0.022 * (x / W) ** 2;

    const random = Math.random();

    add(
      2,
      x,
      topY - random * random * 0.016,
      front + 0.004
    );
  }

  for (let i = 0; i < 380; i++) {
    const x =
      -W + Math.random() * 2 * W;

    const lowerY =
      0.282 +
      0.032 * Math.exp(-((x / 0.034) ** 2)) +
      0.026 * (x / W) ** 4;

    add(
      2,
      x,
      lowerY + Math.random() * 0.004,
      front + 0.002
    );
  }

  for (const side of [-1, 1]) {
    for (let i = 0; i < 70; i++) {
      const x = side * W;

      const topY = 0.356;
      const lowerY = 0.308;

      add(
        2,
        x,
        lowerY +
        Math.random() * (topY - lowerY),
        front -
        wrap * W * W +
        Math.random() * 0.004
      );
    }
  }

  for (let i = 0; i < 1500; i++) {
    const x = -W + Math.random() * 2 * W;

    const topY =
      0.378 - 0.022 * (x / W) ** 2;

    const lowerY =
      0.282 +
      0.032 * Math.exp(-((x / 0.034) ** 2)) +
      0.026 * (x / W) ** 4;

    add(
      3,
      x,
      lowerY + Math.random() * (topY - lowerY),
      front - wrap * x * x
    );
  }

  for (const side of [-1, 1]) {
    for (let i = 0; i < 70; i++) {
      const t = Math.random();

      const x = side * (W + t * 0.03);

      const z =
        front -
        wrap * W * W -
        t * 0.15;

      add(
        2,
        x,
        0.348 + (Math.random() - 0.5) * 0.004,
        z
      );
    }
  }

  return dots;
}

/* ============================================
   MICROCHIP PARTICLES
============================================ */

function buildChip() {
  const dots = [];

  const cx = CHIP_CENTER_X;
  const cy = CHIP_CENTER_Y;
  const cz = CHIP_CENTER_Z;

  for (let i = 0; i < CHIP_COLS; i++) {
    for (let j = 0; j < CHIP_ROWS; j++) {
      const x =
        cx -
        CHIP_WIDTH / 2 +
        (i / (CHIP_COLS - 1)) * CHIP_WIDTH;

      const y =
        cy -
        CHIP_HEIGHT / 2 +
        (j / (CHIP_ROWS - 1)) * CHIP_HEIGHT;

      dots.push({
        x,
        y,
        z: cz,
        nx: 0,
        ny: 0,
        nz: 1,
        part: 1
      });
    }
  }

  for (let j = 0; j < CHIP_ROWS; j++) {
    const y =
      cy -
      CHIP_HEIGHT / 2 +
      (j / (CHIP_ROWS - 1)) * CHIP_HEIGHT;

    for (const side of [-1, 1]) {
      dots.push({
        x:
          cx +
          side * (CHIP_WIDTH / 2 + 0.008),

        y,
        z: cz,

        nx: 0,
        ny: 0,
        nz: 1,

        part: 1
      });
    }
  }

  return dots;
}

/* ============================================
   VOXEL-BASED PARTICLE DISTRIBUTION
============================================ */

function thinCandidates(candidates, targetCount) {
  if (!candidates.length || targetCount <= 0) {
    return [];
  }

  const voxels = new Map();

  for (let i = 0; i < candidates.length; i++) {
    const candidate = candidates[i];

    const key =
      `${Math.floor(candidate.x / VOXEL_SIZE)},` +
      `${Math.floor(candidate.y / VOXEL_SIZE)},` +
      `${Math.floor(candidate.z / VOXEL_SIZE)}`;

    if (!voxels.has(key)) {
      voxels.set(key, []);
    }

    voxels.get(key).push(i);
  }

  const needed = Math.ceil(targetCount * 1.8);

  let low = 0;
  let high = 2000;
  let cap = 0;

  while (low <= high) {
    const middle = (low + high) >> 1;

    let total = 0;

    for (const entries of voxels.values()) {
      total += Math.min(entries.length, middle);

      if (total >= needed) {
        break;
      }
    }

    if (total >= needed) {
      cap = middle;
      high = middle - 1;
    } else {
      low = middle + 1;
    }
  }

  if (cap === 0) {
    cap = Math.max(1, low);
  }

  const pool = [];

  for (const entries of voxels.values()) {
    const kept =
      entries.length > cap
        ? entries.slice(0, cap)
        : entries;

    pool.push(...kept);
  }

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const output = [];

  for (let i = 0; i < targetCount; i++) {
    const index =
      i < pool.length
        ? pool[i]
        : Math.floor(Math.random() * candidates.length);

    output.push(candidates[index]);
  }

  return output;
}

/* ============================================
   DEPTH AND SURFACE DETAIL
============================================ */

function computeDepthValues(allDots, candidates) {
  const radius = DEPTH_RADIUS;

  const half = candidates.slice(
    0,
    Math.floor(candidates.length / 2)
  );

  const grid = new Map();

  for (let i = 0; i < half.length; i++) {
    const candidate = half[i];

    const key =
      `${Math.floor(candidate.x / radius)},` +
      `${Math.floor(candidate.y / radius)},` +
      `${Math.floor(candidate.z / radius)}`;

    if (!grid.has(key)) {
      grid.set(key, []);
    }

    grid.get(key).push(i);
  }

  const counts = new Float32Array(allDots.length);
  const ridges = new Float32Array(allDots.length);

  for (let k = 0; k < allDots.length; k++) {
    const dot = allDots[k];

    const gx = Math.floor(dot.x / radius);
    const gy = Math.floor(dot.y / radius);
    const gz = Math.floor(dot.z / radius);

    let count = 0;

    let ax = 0;
    let ay = 0;
    let az = 0;

    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          const entries = grid.get(
            `${gx + dx},${gy + dy},${gz + dz}`
          );

          if (!entries) continue;

          for (const index of entries) {
            const candidate = half[index];

            const ux = candidate.x - dot.x;
            const uy = candidate.y - dot.y;
            const uz = candidate.z - dot.z;

            const distanceSquared =
              ux * ux +
              uy * uy +
              uz * uz;

            if (
              distanceSquared <
              radius * radius
            ) {
              count++;

              ax += ux;
              ay += uy;
              az += uz;
            }
          }
        }
      }
    }

    counts[k] = count;

    if (count > 0) {
      ridges[k] =
        -(
          (ax / count) * dot.nx +
          (ay / count) * dot.ny +
          (az / count) * dot.nz
        ) / radius;
    }
  }

  const sortedCounts = Array.from(counts)
    .sort((a, b) => a - b);

  const median =
    sortedCounts[
    Math.floor(sortedCounts.length / 2)
    ] || 1;

  const sortedRidges = Array.from(
    ridges,
    Math.abs
  ).sort((a, b) => a - b);

  const percentile90 =
    sortedRidges[
    Math.floor(sortedRidges.length * 0.9)
    ] || 1;

  for (let i = 0; i < allDots.length; i++) {
    allDots[i].ridge = clamp(
      ridges[i] / percentile90,
      -1,
      1
    );

    allDots[i].thin = clamp(
      1 - counts[i] / (0.55 * median),
      0,
      1
    );
  }
}

/* ============================================
   MODEL DOWNLOADING
============================================ */

async function fetchModel(url, signal, onProgress) {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(
      `Portrait model HTTP ${response.status}`
    );
  }

  const contentLength =
    Number(response.headers.get('content-length')) ||
    1.5 * 1024 * 1024;

  if (!response.body) {
    const buffer = await response.arrayBuffer();

    onProgress?.(1);

    return buffer;
  }

  const reader = response.body.getReader();

  const chunks = [];

  let received = 0;

  while (true) {
    const { done, value } = await reader.read();

    if (done) break;

    chunks.push(value);
    received += value.byteLength;

    onProgress?.(
      clamp(received / contentLength, 0, 0.95)
    );
  }

  const output = new Uint8Array(received);

  let offset = 0;

  for (const chunk of chunks) {
    output.set(chunk, offset);
    offset += chunk.byteLength;
  }

  onProgress?.(1);

  return output.buffer;
}

/* ============================================
   RESOURCE CLEANUP
============================================ */

function disposeModel(scene) {
  if (!scene) return;

  scene.traverse(object => {
    if (!object.isMesh) return;

    object.geometry?.dispose();

    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material];

    for (const material of materials) {
      if (!material) continue;

      for (const value of Object.values(material)) {
        if (value?.isTexture) {
          value.dispose();
        }
      }

      material.dispose();
    }
  });
}

/* ============================================
   MAIN PORTRAIT ENGINE
============================================ */

export function startPortrait({
  host,
  onProgress,
  onReady,
  onError,
  reducedMotion = false,
  visibleRef
}) {
  let aborted = false;
  let animationFrame = 0;

  let renderer = null;
  let scene = null;

  let resizeObserver = null;

  let bustPoints = null;
  let lightPoints = null;
  let dustPoints = null;

  let loadedModel = null;

  const controller = new AbortController();

  const resources = new Set();

  const register = resource => {
    resources.add(resource);
    return resource;
  };

  const camera = new THREE.PerspectiveCamera(
    30,
    1,
    0.1,
    100
  );

  const light = new THREE.Vector3(
    -1.4,
    1.2,
    1.6
  );

  const head = new THREE.Vector2();

  const pointerNDC = new THREE.Vector2();

  const raycaster = new THREE.Raycaster();

  const plane = new THREE.Plane(
    new THREE.Vector3(0, 0, 1),
    -2.6
  );

  const hit = new THREE.Vector3();

  const lightTarget = new THREE.Vector3();

  const headTarget = new THREE.Vector2();

  const bustGroup = new THREE.Group();

  const cursor = new THREE.Vector2();
  const cursorTarget = new THREE.Vector2();

  const state = {
    last: 0,
    time: 0,

    assemble: 0,
    lightOn: 0,
    dustOn: 0,

    pointerActive: false,

    nextGlint: 4.6,
    glintActive: false,
    glintStart: 0,

    glintMin: -0.365,
    glintMax: 0.74,

    ready: false
  };

  /* ========================================
     SHADER UNIFORMS
  ======================================== */

  const uBust = {
    uTime: { value: 0 },
    uAssemble: { value: 0 },

    uSize: { value: 26 },

    uGlint: { value: -9 },
    uShine: { value: 99 },

    uHead: {
      value: new THREE.Vector2()
    },

    uLight: {
      value: light.clone()
    },

    uRingCenter: {
      value: new THREE.Vector2(0, -0.15)
    },

    uRingRadius: {
      value: 1
    },

    uInk: {
      value: new THREE.Color(DOT_COLOR)
    },

    uBlue: {
      value: new THREE.Color(TECH_COLOR)
    },

    uCream: {
      value: new THREE.Color(CREAM_COLOR)
    }
  };

  const uLight = {
    uSize: { value: 240 },
    uOn: { value: 0 }
  };

  const uDust = {
    uTime: { value: 0 },
    uSize: { value: 22 },
    uOn: { value: 0 },

    uInk: {
      value: new THREE.Color(TECH_COLOR)
    }
  };

  /* ========================================
     RESPONSIVE CAMERA
  ======================================== */

  const resize = () => {
    if (!renderer || aborted) return;

    const rect = host.getBoundingClientRect();

    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);

    const dpr = Math.min(
      window.devicePixelRatio || 1,
      1.8
    );

    const tanHalf = Math.tan(
      15 * Math.PI / 180
    );

    renderer.setPixelRatio(dpr);

    renderer.setSize(
      width,
      height,
      false
    );

    camera.aspect = width / height;

    const distance = Math.max(
      2.35 / tanHalf,
      1.7 / (tanHalf * (width / height))
    );

    camera.position.set(
      0,
      -0.15,
      distance
    );

    camera.lookAt(
      0,
      -0.15,
      0
    );

    camera.updateProjectionMatrix();

    uBust.uRingRadius.value =
      92 * (2 * distance * tanHalf / height);

    uBust.uSize.value = 26 * dpr;
    uLight.uSize.value = 240 * dpr;
    uDust.uSize.value = 22 * dpr;
  };

  /* ========================================
     POINTER INTERACTION
  ======================================== */

  const pointerMove = event => {
    if (
      reducedMotion ||
      (
        event.pointerType !== 'mouse' &&
        event.pointerType !== 'pen'
      )
    ) {
      return;
    }

    const rect = host.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    state.pointerActive = true;

    pointerNDC.set(
      clamp(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -1,
        1
      ),

      clamp(
        1 - ((event.clientY - rect.top) / rect.height) * 2,
        -1,
        1
      )
    );

    cursorTarget.copy(pointerNDC);
  };

  const pointerLeave = () => {
    state.pointerActive = false;

    cursorTarget.set(0, 0);
  };

  const ready = () => {
    if (state.ready || aborted) return;

    state.ready = true;

    onReady?.();
  };

  /* ========================================
     ANIMATION
  ======================================== */

  const paint = now => {
    animationFrame = 0;

    if (aborted || !renderer || !scene) return;

    const dt = Math.min(
      Math.max((now - state.last) / 1000, 0),
      0.05
    );

    state.last = now;

    const visible =
      visibleRef?.current !== false;

    if (visible && !document.hidden) {
      state.time += dt;

      const t = state.time;

      state.assemble = reducedMotion
        ? 1
        : Math.min(1, t / 2.6);

      uBust.uAssemble.value =
        state.assemble;

      uBust.uTime.value =
        reducedMotion ? 0 : t;

      uDust.uTime.value =
        reducedMotion ? 0 : t;

      const lightFactor =
        1 - Math.exp(-dt * 4);

      const dustFactor =
        1 - Math.exp(-dt * 0.8);

      state.lightOn +=
        (
          Math.min(1, 1.6 * state.assemble) -
          state.lightOn
        ) * lightFactor;

      state.dustOn +=
        (1 - state.dustOn) * dustFactor;

      uLight.uOn.value = reducedMotion
        ? 1
        : state.lightOn;

      uDust.uOn.value = reducedMotion
        ? 1
        : state.dustOn;

      if (state.assemble > 0.55) {
        ready();
      }

      /* SHINE */

      if (t >= 2.34 && t <= 4.54) {
        const progress =
          (t - 2.34) / 2.2;

        uBust.uShine.value =
          2.8 -
          (
            1 -
            (1 - progress) ** 2
          ) * 7.4;
      } else {
        uBust.uShine.value = 99;
      }

      /* GLINT */

      if (
        !state.glintActive &&
        t >= state.nextGlint
      ) {
        state.glintActive = true;
        state.glintStart = t;
      }

      if (state.glintActive) {
        const glintProgress =
          (t - state.glintStart) / 0.9;

        if (glintProgress >= 1) {
          state.glintActive = false;

          uBust.uGlint.value = -9;

          state.nextGlint = t + 4.2;
        } else {
          uBust.uGlint.value =
            state.glintMin +
            (
              state.glintMax -
              state.glintMin
            ) * glintProgress;
        }
      } else {
        uBust.uGlint.value = -9;
      }

      /* POINTER LIGHTING */

      const idle = !state.pointerActive;

      if (idle) {
        lightTarget.set(
          1.9 * Math.sin(0.45 * t),
          0.5 + 0.8 * Math.cos(0.33 * t),
          2.6
        );

        headTarget.set(
          0.35 * Math.sin(0.45 * t),
          0.12 * Math.cos(0.33 * t)
        );
      } else {
        raycaster.setFromCamera(
          pointerNDC,
          camera
        );

        if (
          raycaster.ray.intersectPlane(
            plane,
            hit
          )
        ) {
          lightTarget.copy(hit);

          headTarget.set(
            0.5 * hit.x,
            0.18 * hit.y
          );
        } else {
          lightTarget.set(0, 0.5, 2.6);
          headTarget.set(0, 0);
        }
      }

      light.lerp(
        lightTarget,
        1 - Math.exp(-dt * (idle ? 1.5 : 5))
      );

      head.lerp(
        headTarget,
        1 - Math.exp(-dt * (idle ? 1.5 : 3))
      );

      uBust.uLight.value.copy(light);

      uBust.uHead.value.set(
        head.x,
        -head.y
      );

      if (lightPoints) {
        lightPoints.position.copy(light);
      }

      /* PHYSICAL PORTRAIT RESPONSE */

      cursor.lerp(
        cursorTarget,
        1 - Math.exp(-dt * 4.5)
      );

      bustGroup.rotation.y =
        cursor.x * 0.065;

      bustGroup.rotation.x =
        cursor.y * -0.035;

      bustGroup.position.x =
        cursor.x * 0.065;

      bustGroup.position.y =
        cursor.y * 0.035;

      renderer.render(scene, camera);
    }

    if (!reducedMotion) {
      animationFrame =
        requestAnimationFrame(paint);
    }
  };

  /* ========================================
     INITIALIZATION
  ======================================== */

  const initialize = async () => {
    try {
      if (aborted) return;

      scene = new THREE.Scene();

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: 'high-performance'
      });

      renderer.setClearColor(
        0x0f110d,
        0
      );

      host.appendChild(renderer.domElement);

      const bustMaterial = register(
        new THREE.ShaderMaterial({
          uniforms: uBust,

          vertexShader: BUST_VERT,
          fragmentShader: BUST_FRAG,

          transparent: true,
          depthWrite: false,

          blending: THREE.AdditiveBlending
        })
      );

      const lightMaterial = register(
        new THREE.ShaderMaterial({
          uniforms: uLight,

          vertexShader: LIGHT_VERT,
          fragmentShader: LIGHT_FRAG,

          transparent: true,
          depthWrite: false,

          blending: THREE.AdditiveBlending
        })
      );

      const dustMaterial = register(
        new THREE.ShaderMaterial({
          uniforms: uDust,

          vertexShader: DUST_VERT,
          fragmentShader: DUST_FRAG,

          transparent: true,
          depthWrite: false,

          blending: THREE.AdditiveBlending
        })
      );

      resizeObserver =
        new ResizeObserver(resize);

      resizeObserver.observe(host);

      resize();

      /* LOAD MODEL */

      const buffer = await fetchModel(
        MODEL_URL,
        controller.signal,

        progress => {
          if (!aborted) {
            onProgress?.(
              Math.round(progress * 88)
            );
          }
        }
      );

      if (aborted) return;

      const baseURL = MODEL_URL.slice(
        0,
        MODEL_URL.lastIndexOf('/') + 1
      );

      const gltf =
        await new GLTFLoader().parseAsync(
          buffer,
          baseURL
        );

      if (aborted) {
        disposeModel(gltf.scene);
        return;
      }

      loadedModel = gltf.scene;

      /* FIND MODEL MESH */

      let mesh = null;

      loadedModel.traverse(object => {
        if (object.isMesh && !mesh) {
          mesh = object;
        }
      });

      if (!mesh) {
        throw new Error(
          'No mesh found in portrait asset'
        );
      }

      /* SAMPLE PARTICLES */

      const candidates =
        sampleCandidates(mesh);

      if (aborted) return;

      onProgress?.(90);

      const visor =
        buildVisor(candidates);

      const chip =
        buildChip();

      const bust =
        thinCandidates(
          candidates,
          N_DOTS - visor.length - chip.length
        );

      const all = [
        ...bust,
        ...visor,
        ...chip
      ];

      computeDepthValues(
        all,
        candidates
      );

      if (aborted) return;

      /* BUILD BUFFER ATTRIBUTES */

      const count = all.length;

      const positions =
        new Float32Array(count * 3);

      const normals =
        new Float32Array(count * 3);

      const randoms =
        new Float32Array(count);

      const parts =
        new Float32Array(count);

      const shades =
        new Float32Array(count * 2);

      let glintMin = Infinity;
      let glintMax = -Infinity;

      for (let i = 0; i < count; i++) {
        const dot = all[i];

        const index = i * 3;

        positions[index] =
          dot.x * P_SCALE;

        positions[index + 1] =
          dot.y * P_SCALE - P_OFFY;

        positions[index + 2] =
          dot.z * P_SCALE;

        normals[index] = dot.nx;
        normals[index + 1] = dot.ny;
        normals[index + 2] = dot.nz;

        randoms[i] = Math.random();

        parts[i] = dot.part || 0;

        shades[i * 2] = dot.ridge;
        shades[i * 2 + 1] = dot.thin;

        if (dot.part > 0) {
          glintMin = Math.min(
            glintMin,
            dot.x
          );

          glintMax = Math.max(
            glintMax,
            dot.x
          );
        }
      }

      state.glintMin =
        glintMin - 0.15;

      state.glintMax =
        glintMax + 0.15;

      /* PORTRAIT GEOMETRY */

      const geometry = register(
        new THREE.BufferGeometry()
      );

      geometry.setAttribute(
        'position',
        new THREE.BufferAttribute(
          positions,
          3
        )
      );

      geometry.setAttribute(
        'aNormal',
        new THREE.BufferAttribute(
          normals,
          3
        )
      );

      geometry.setAttribute(
        'aRand',
        new THREE.BufferAttribute(
          randoms,
          1
        )
      );

      geometry.setAttribute(
        'aPart',
        new THREE.BufferAttribute(
          parts,
          1
        )
      );

      geometry.setAttribute(
        'aShade',
        new THREE.BufferAttribute(
          shades,
          2
        )
      );

      bustPoints = new THREE.Points(
        geometry,
        bustMaterial
      );

      bustPoints.frustumCulled = false;

      bustGroup.add(bustPoints);

      scene.add(bustGroup);

      /* LIGHT */

      const lightGeometry = register(
        new THREE.BufferGeometry()
      );

      lightGeometry.setAttribute(
        'position',
        new THREE.BufferAttribute(
          new Float32Array([0, 0, 0]),
          3
        )
      );

      lightPoints = new THREE.Points(
        lightGeometry,
        lightMaterial
      );

      lightPoints.frustumCulled = false;

      scene.add(lightPoints);

      /* ATMOSPHERIC DUST */

      const dustGeometry = register(
        new THREE.BufferGeometry()
      );

      const dustPositions =
        new Float32Array(900 * 3);

      const dustRandoms =
        new Float32Array(900);

      for (let i = 0; i < 900; i++) {
        dustPositions[i * 3] =
          (Math.random() - 0.5) * 18;

        dustPositions[i * 3 + 1] =
          (Math.random() - 0.5) * 12;

        dustPositions[i * 3 + 2] =
          -6 + Math.random() * 8;

        dustRandoms[i] = Math.random();
      }

      dustGeometry.setAttribute(
        'position',
        new THREE.BufferAttribute(
          dustPositions,
          3
        )
      );

      dustGeometry.setAttribute(
        'aRand',
        new THREE.BufferAttribute(
          dustRandoms,
          1
        )
      );

      dustPoints = new THREE.Points(
        dustGeometry,
        dustMaterial
      );

      dustPoints.frustumCulled = false;

      scene.add(dustPoints);

      /* RELEASE ORIGINAL MODEL */

      disposeModel(loadedModel);

      loadedModel = null;

      onProgress?.(100);

      /* START RENDERING */

      if (reducedMotion) {
        uBust.uAssemble.value = 1;
        uLight.uOn.value = 1;
        uDust.uOn.value = 1;

        renderer.render(
          scene,
          camera
        );

        ready();
      } else {
        state.last = performance.now();

        animationFrame =
          requestAnimationFrame(paint);
      }
    } catch (error) {
      if (!aborted) {
        onError?.(
          error?.message ||
          'Portrait could not load'
        );
      }
    }
  };

  /* ========================================
     EVENTS
  ======================================== */

  host.addEventListener(
    'pointermove',
    pointerMove,
    { passive: true }
  );

  host.addEventListener(
    'pointerleave',
    pointerLeave
  );

  host.addEventListener(
    'pointercancel',
    pointerLeave
  );

  window.addEventListener(
    'blur',
    pointerLeave
  );

  initialize();

  /* ========================================
     COMPLETE CLEANUP
  ======================================== */

  return () => {
    aborted = true;

    controller.abort();

    cancelAnimationFrame(animationFrame);

    resizeObserver?.disconnect();

    host.removeEventListener(
      'pointermove',
      pointerMove
    );

    host.removeEventListener(
      'pointerleave',
      pointerLeave
    );

    host.removeEventListener(
      'pointercancel',
      pointerLeave
    );

    window.removeEventListener(
      'blur',
      pointerLeave
    );

    if (loadedModel) {
      disposeModel(loadedModel);
      loadedModel = null;
    }

    for (const resource of resources) {
      resource.dispose?.();
    }

    if (renderer) {
      renderer.dispose();
      renderer.forceContextLoss();

      if (
        renderer.domElement.parentNode === host
      ) {
        host.removeChild(
          renderer.domElement
        );
      }
    }
  };
}
