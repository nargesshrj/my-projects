import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const TAU = Math.PI * 2;
const MUG_BOTTOM = -0.55;

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isSmall = () => window.matchMedia('(max-width: 860px)').matches;

/* ------------------------------------------------------------------ *
 * canvas textures
 * ------------------------------------------------------------------ */

function canvas2d(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function cremaTexture() {
  const size = 1024;
  const { canvas, ctx } = canvas2d(size, size);
  const c = size / 2;

  const base = ctx.createRadialGradient(c, size * 0.46, size * 0.03, c, c, size * 0.6);
  base.addColorStop(0, '#d3a86d');
  base.addColorStop(0.42, '#bd8d51');
  base.addColorStop(0.78, '#9a6732');
  base.addColorStop(1, '#7c4e24');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3200; i += 1) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillStyle = `rgba(255,236,206,${0.02 + Math.random() * 0.05})`;
    ctx.beginPath();
    ctx.arc(x, y, Math.random() * 2.2, 0, TAU);
    ctx.fill();
  }

  // rosetta
  ctx.save();
  ctx.translate(c, size * 0.52);
  const leaves = 9;
  for (let i = 0; i < leaves; i += 1) {
    const t = i / (leaves - 1);
    const y = -size * 0.3 + t * size * 0.6;
    const spread = size * (0.31 - 0.2 * t);
    const height = size * 0.085 * (1 - 0.4 * t);
    ctx.fillStyle = `rgba(255,251,244,${0.94 - 0.12 * t})`;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(dir * spread * 0.45, y - height * 0.35, dir * spread, y + height * 0.25, dir * spread * 0.16, y + height);
      ctx.bezierCurveTo(dir * spread * 0.09, y + height * 0.55, dir * spread * 0.04, y + height * 0.3, 0, y);
      ctx.fill();
    }
  }

  ctx.strokeStyle = 'rgba(255,251,244,0.85)';
  ctx.lineWidth = size * 0.011;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.3);
  ctx.lineTo(0, size * 0.34);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, size * 0.37);
  ctx.bezierCurveTo(-size * 0.1, size * 0.3, -size * 0.07, size * 0.22, 0, size * 0.28);
  ctx.bezierCurveTo(size * 0.07, size * 0.22, size * 0.1, size * 0.3, 0, size * 0.37);
  ctx.fill();
  ctx.restore();

  const rim = ctx.createRadialGradient(c, c, size * 0.34, c, c, size * 0.52);
  rim.addColorStop(0, 'rgba(84,46,18,0)');
  rim.addColorStop(1, 'rgba(72,38,14,0.55)');
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function steamTexture() {
  const w = 512;
  const h = 1024;
  const { canvas, ctx } = canvas2d(w, h);
  ctx.filter = 'blur(16px)';
  const puffs = 30;
  for (let i = 0; i < puffs; i += 1) {
    const t = i / puffs;
    const y = h * (0.98 - t * 0.95);
    const sway = Math.sin(t * Math.PI * 2.4) * w * 0.13 * (0.4 + t);
    const x = w / 2 + sway + (Math.random() - 0.5) * w * 0.09;
    const r = w * (0.1 + 0.17 * Math.sin(t * Math.PI)) * (0.75 + Math.random() * 0.45);
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    const alpha = 0.5 * (1 - t * 0.42);
    grad.addColorStop(0, `rgba(255,255,255,${alpha})`);
    grad.addColorStop(0.55, `rgba(255,253,248,${alpha * 0.4})`);
    grad.addColorStop(1, 'rgba(255,252,246,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.filter = 'none';
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function beanTexture() {
  const s = 256;
  const { canvas, ctx } = canvas2d(s, s);
  ctx.fillStyle = '#5a3418';
  ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 1600; i += 1) {
    const x = Math.random() * s;
    const y = Math.random() * s;
    const r = Math.random() * 7 + 1;
    ctx.fillStyle = Math.random() > 0.5
      ? `rgba(158,102,52,${Math.random() * 0.16})`
      : `rgba(28,13,5,${Math.random() * 0.22})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  const sheen = ctx.createLinearGradient(0, 0, s, s);
  sheen.addColorStop(0, 'rgba(255,214,160,0.16)');
  sheen.addColorStop(0.5, 'rgba(255,214,160,0)');
  sheen.addColorStop(1, 'rgba(255,214,160,0.1)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function bokehBeanTexture() {
  const s = 256;
  const { canvas, ctx } = canvas2d(s, s);
  ctx.filter = 'blur(10px)';
  const blobs = [
    [128, 128, 74, '#4b2a12', 0.95],
    [104, 142, 52, '#7a4520', 0.5],
    [156, 112, 44, '#2f1a0b', 0.45],
  ];
  for (const [x, y, r, color, alpha] of blobs) {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(0.7, color);
    grad.addColorStop(1, 'rgba(75,42,18,0)');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.filter = 'none';
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function radialTexture(inner, outer) {
  const s = 256;
  const { canvas, ctx } = canvas2d(s, s);
  const grad = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.55, outer);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ------------------------------------------------------------------ *
 * geometry helpers
 * ------------------------------------------------------------------ */

function taperedTube(curve, radiusAt, tubular = 40, radial = 8, aspect = 1) {
  const frames = curve.computeFrenetFrames(tubular, false);
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  const point = new THREE.Vector3();

  for (let i = 0; i <= tubular; i += 1) {
    const t = i / tubular;
    curve.getPointAt(t, point);
    const normal = frames.normals[i];
    const binormal = frames.binormals[i];
    const radius = radiusAt(t);
    for (let j = 0; j <= radial; j += 1) {
      const v = (j / radial) * TAU;
      const sin = Math.sin(v) * aspect;
      const cos = -Math.cos(v);
      const nx = cos * normal.x + sin * binormal.x;
      const ny = cos * normal.y + sin * binormal.y;
      const nz = cos * normal.z + sin * binormal.z;
      const len = Math.hypot(nx, ny, nz) || 1;
      positions.push(point.x + radius * nx, point.y + radius * ny, point.z + radius * nz);
      normals.push(nx / len, ny / len, nz / len);
      uvs.push(t, j / radial);
    }
  }

  for (let i = 1; i <= tubular; i += 1) {
    for (let j = 1; j <= radial; j += 1) {
      const a = (radial + 1) * (i - 1) + (j - 1);
      const b = (radial + 1) * i + (j - 1);
      const c = (radial + 1) * i + j;
      const d = (radial + 1) * (i - 1) + j;
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

function ribbonGeometry(curve, widthAt, segments = 150) {
  const frames = curve.computeFrenetFrames(segments, false);
  const positions = [];
  const uvs = [];
  const indices = [];
  const point = new THREE.Vector3();

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    curve.getPointAt(t, point);
    const binormal = frames.binormals[i];
    const half = widthAt(t) * 0.5;
    positions.push(point.x - binormal.x * half, point.y - binormal.y * half, point.z - binormal.z * half);
    positions.push(point.x + binormal.x * half, point.y + binormal.y * half, point.z + binormal.z * half);
    uvs.push(0, t, 1, t);
  }

  for (let i = 0; i < segments; i += 1) {
    const a = i * 2;
    indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function beanGeometry() {
  const geo = new THREE.SphereGeometry(0.5, 28, 20);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i);
    v.x *= 1;
    v.y *= 0.62;
    v.z *= 0.8;
    if (v.y > 0) {
      const crease = Math.exp(-(v.z * v.z) / 0.012);
      v.y -= 0.16 * crease * Math.cos(v.x * 2.4);
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

/* ------------------------------------------------------------------ *
 * scene
 * ------------------------------------------------------------------ */

export function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall() ? 1.6 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  if ('transmissionResolutionScale' in renderer) {
    renderer.transmissionResolutionScale = isSmall() ? 0.5 : 1;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 120);
  camera.position.set(0, 2.9, 5.6);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.06).texture;
  scene.environment = envTexture;

  /* ---------- backdrop ---------- */

  const backdrop = new THREE.Mesh(
    new THREE.SphereGeometry(45, 32, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color('#fdf3e3') },
        uBottom: { value: new THREE.Color('#ead3b0') },
        uGlow: { value: new THREE.Color('#ffcf8e') },
      },
      vertexShader: /* glsl */`
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */`
        uniform vec3 uTop;
        uniform vec3 uBottom;
        uniform vec3 uGlow;
        varying vec3 vDir;
        void main() {
          float h = clamp(vDir.y * 0.5 + 0.5, 0.0, 1.0);
          vec3 color = mix(uBottom, uTop, smoothstep(0.2, 0.95, h));
          float glow = exp(-(vDir.x * vDir.x * 2.2 + pow(vDir.y - 0.02, 2.0) * 2.6));
          color += uGlow * glow * 0.34 * smoothstep(0.0, 0.5, vDir.z);
          color *= 1.0 - 0.1 * smoothstep(0.3, 1.0, length(vDir.xz));
          gl_FragColor = vec4(color, 1.0);
        }
      `,
    }),
  );
  scene.add(backdrop);

  /* ---------- lights ---------- */

  scene.add(new THREE.HemisphereLight(0xfff4e4, 0xc39c74, 1.15));

  const key = new THREE.DirectionalLight(0xffe8c8, 2.6);
  key.position.set(3.4, 4.8, 4.4);
  scene.add(key);

  const rim = new THREE.PointLight(0xffc98a, 26, 22, 2);
  rim.position.set(-2.8, 2.4, -3.2);
  scene.add(rim);

  const fill = new THREE.PointLight(0xfff3df, 16, 20, 2);
  fill.position.set(3.6, 0.2, 2.8);
  scene.add(fill);

  /* ---------- halo ---------- */

  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: radialTexture('rgba(255,214,150,0.9)', 'rgba(255,190,110,0.32)'),
    color: 0xffffff,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    opacity: 0.6,
  }));
  halo.scale.set(10, 10, 1);
  halo.position.set(0, 0.9, -5);
  scene.add(halo);

  /* ---------- pedestal ---------- */

  const pedestalMat = new THREE.MeshStandardMaterial({
    color: 0xc9a880,
    roughness: 1,
    metalness: 0,
    envMapIntensity: 0.15,
  });
  const pedestal = new THREE.Group();
  const pedestalTop = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.6, 0.42, 72), pedestalMat);
  pedestalTop.position.y = MUG_BOTTOM - 0.21;
  const pedestalBase = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.88, 0.16, 72), pedestalMat);
  pedestalBase.position.y = MUG_BOTTOM - 0.5;
  pedestal.add(pedestalTop, pedestalBase);
  scene.add(pedestal);

  const contact = new THREE.Mesh(
    new THREE.PlaneGeometry(2.35, 2.35),
    new THREE.MeshBasicMaterial({
      map: radialTexture('rgba(92,52,24,0.75)', 'rgba(92,52,24,0.18)'),
      transparent: true,
      depthWrite: false,
      opacity: 0.42,
    }),
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = MUG_BOTTOM + 0.004;
  scene.add(contact);

  /* ---------- mug ---------- */

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.07,
    transmission: 1,
    thickness: 0.5,
    ior: 1.5,
    transparent: true,
    side: THREE.DoubleSide,
    envMapIntensity: 1.05,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    attenuationColor: new THREE.Color('#fff6e8'),
    attenuationDistance: 6,
    specularIntensity: 0.8,
  });

  const mugPivot = new THREE.Group();
  const mugSpin = new THREE.Group();
  mugPivot.position.y = MUG_BOTTOM;
  mugPivot.add(mugSpin);
  scene.add(mugPivot);

  const profile = [
    [0.0, 0.02], [0.42, 0.02], [0.56, 0.06], [0.6, 0.16], [0.63, 0.36],
    [0.67, 0.72], [0.71, 1.12], [0.735, 1.42], [0.75, 1.52],
    [0.715, 1.52], [0.7, 1.42], [0.675, 1.12], [0.635, 0.72],
    [0.595, 0.36], [0.565, 0.18], [0.5, 0.12], [0.0, 0.12],
  ].map(([x, y]) => new THREE.Vector2(x, y));

  const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 80), glassMat);
  mugSpin.add(body);

  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.7, 1.18, 0),
    new THREE.Vector3(1.12, 1.14, 0),
    new THREE.Vector3(1.32, 0.9, 0),
    new THREE.Vector3(1.16, 0.62, 0),
    new THREE.Vector3(0.66, 0.5, 0),
  ]);
  const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 48, 0.072, 14, false), glassMat);
  mugSpin.add(handle);

  const coffee = new THREE.Mesh(
    new THREE.CylinderGeometry(0.663, 0.57, 1.12, 56, 1, false),
    new THREE.MeshStandardMaterial({ color: 0x7d4a24, roughness: 0.32, metalness: 0, envMapIntensity: 0.6 }),
  );
  coffee.position.y = 0.68;
  mugSpin.add(coffee);

  const crema = new THREE.Mesh(
    new THREE.CircleGeometry(0.664, 72),
    new THREE.MeshStandardMaterial({
      map: cremaTexture(),
      roughness: 0.58,
      metalness: 0,
      envMapIntensity: 0.5,
    }),
  );
  crema.rotation.x = -Math.PI / 2;
  crema.position.y = 1.243;
  mugSpin.add(crema);

  const foamRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.658, 0.022, 8, 72),
    new THREE.MeshStandardMaterial({ color: 0xf3dcbc, roughness: 0.6, metalness: 0 }),
  );
  foamRing.rotation.x = Math.PI / 2;
  foamRing.position.y = 1.243;
  mugSpin.add(foamRing);

  /* ---------- steam ---------- */

  const steamTex = steamTexture();
  const steamLayers = [];
  const steamGroup = new THREE.Group();
  // sits right on the crema so the plume reads as rising out of the cup
  steamGroup.position.set(0, 0.72, 0.14);
  scene.add(steamGroup);

  for (let i = 0; i < 3; i += 1) {
    const map = steamTex.clone();
    map.needsUpdate = true;
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    const mat = new THREE.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      opacity: 0,
      color: 0xe2dbd0,
    });
    const h = 1.42 + i * 0.24;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.68 + i * 0.2, h), mat);
    mesh.position.set((i - 1) * 0.13, h * 0.42, -i * 0.05);
    mesh.userData.speed = 0.055 + i * 0.022;
    mesh.userData.phase = i * 1.7;
    mesh.userData.baseX = mesh.position.x;
    mesh.userData.baseY = mesh.position.y;
    steamGroup.add(mesh);
    steamLayers.push(mesh);
  }

  /* ---------- milk splash ---------- */

  const milkMat = new THREE.MeshPhysicalMaterial({
    color: 0xfffbf4,
    roughness: 0.07,
    metalness: 0,
    envMapIntensity: 2.1,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    side: THREE.DoubleSide,
  });

  const splashPivot = new THREE.Group();
  const splashSpin = new THREE.Group();
  splashPivot.add(splashSpin);
  scene.add(splashPivot);

  // crown of milk that wraps the back and sides, leaving the mug's face clear
  const armCount = isSmall() ? 12 : 18;
  for (let i = 0; i < armCount; i += 1) {
    const angle = Math.PI + 0.2 + (i / (armCount - 1)) * (Math.PI - 0.4);
    const length = 0.95 + Math.random() * 0.85;
    const lift = 0.42 + Math.random() * 0.5;
    const baseR = 0.66;
    const swirl = 0.3;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(angle) * baseR, 0.12, Math.sin(angle) * baseR),
      new THREE.Vector3(Math.cos(angle + swirl * 0.5) * (baseR + length * 0.42), 0.12 + lift * 0.95, Math.sin(angle + swirl * 0.5) * (baseR + length * 0.42)),
      new THREE.Vector3(Math.cos(angle + swirl) * (baseR + length * 0.82), 0.12 + lift * 1.2, Math.sin(angle + swirl) * (baseR + length * 0.82)),
      new THREE.Vector3(Math.cos(angle + swirl * 1.4) * (baseR + length), 0.12 + lift * 0.6, Math.sin(angle + swirl * 1.4) * (baseR + length)),
    ]);
    const radius = 0.04 + Math.random() * 0.045;
    const arm = new THREE.Mesh(taperedTube(curve, (t) => radius * (1 - t) ** 1.25 + 0.004, 34, 8, 2.2), milkMat);
    splashSpin.add(arm);

    if (i % 2 === 0) {
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.026 + Math.random() * 0.032, 12, 10), milkMat);
      drop.position.set(
        Math.cos(angle + swirl * 1.7) * (baseR + length * 1.06),
        0.12 + lift * (0.8 + Math.random() * 0.6),
        Math.sin(angle + swirl * 1.7) * (baseR + length * 1.06),
      );
      splashSpin.add(drop);
    }
  }

  // short licks around the front of the base
  for (const angle of [Math.PI * 0.18, Math.PI * 0.34, Math.PI * 0.66, Math.PI * 0.82]) {
    const baseR = 0.68;
    const length = 0.34;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(angle) * baseR, 0.1, Math.sin(angle) * baseR),
      new THREE.Vector3(Math.cos(angle + 0.12) * (baseR + length * 0.6), 0.34, Math.sin(angle + 0.12) * (baseR + length * 0.6)),
      new THREE.Vector3(Math.cos(angle + 0.24) * (baseR + length), 0.22, Math.sin(angle + 0.24) * (baseR + length)),
    ]);
    const arm = new THREE.Mesh(taperedTube(curve, (t) => 0.05 * (1 - t) ** 1.2 + 0.004, 24, 7), milkMat);
    splashSpin.add(arm);
  }

  // soft plumes of milk rising behind the mug
  for (const [from, to, spread] of [[2.45, 3.3, 0.2], [3.6, 4.4, 0.24], [4.7, 5.5, 0.18]]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(from) * 0.72, 0.35, Math.sin(from) * 0.72),
      new THREE.Vector3(Math.cos(from + 0.25) * 1.1, 1.0, Math.sin(from + 0.25) * 1.1),
      new THREE.Vector3(Math.cos(to) * 1.22, 1.35, Math.sin(to) * 1.22),
      new THREE.Vector3(Math.cos(to + 0.2) * 1.05, 1.6, Math.sin(to + 0.2) * 1.05),
    ]);
    const lobe = new THREE.Mesh(
      taperedTube(curve, (t) => spread * Math.sin(Math.PI * t * 0.9) ** 0.7 + 0.02, 56, 12),
      milkMat,
    );
    lobe.scale.z = 0.6;
    splashSpin.add(lobe);
  }

  /* ---------- golden ribbon ---------- */

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xdfa04a,
    metalness: 0.88,
    roughness: 0.26,
    envMapIntensity: 1.6,
    emissive: new THREE.Color('#8a4a09'),
    emissiveIntensity: 0.45,
    side: THREE.DoubleSide,
  });

  const ribbonPivot = new THREE.Group();
  const ribbonSpin = new THREE.Group();
  ribbonPivot.add(ribbonSpin);
  scene.add(ribbonPivot);

  // wide satin ribbon wrapping the mug: front-left, behind, then front-right
  const wrapPoints = [];
  const wrapSteps = 64;
  for (let i = 0; i <= wrapSteps; i += 1) {
    const t = i / wrapSteps;
    const angle = 2.15 + t * 4.5;
    const radius = 1.12 - 0.12 * t;
    wrapPoints.push(new THREE.Vector3(
      Math.cos(angle) * radius,
      -0.25 + t * 2.0,
      Math.sin(angle) * radius,
    ));
  }
  const wrap = new THREE.Mesh(
    ribbonGeometry(
      new THREE.CatmullRomCurve3(wrapPoints),
      (t) => 0.02 + 0.36 * Math.min(1, Math.sin(Math.PI * t) * 4),
      220,
    ),
    goldMat,
  );
  ribbonSpin.add(wrap);

  // tail arcing over the mug
  const sweepCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.95, 1.1, -0.5),
    new THREE.Vector3(-0.95, 1.6, -0.32),
    new THREE.Vector3(0.2, 1.78, -0.38),
    new THREE.Vector3(1.35, 1.52, -0.52),
    new THREE.Vector3(2.15, 1.15, -0.95),
  ]);
  const sweep = new THREE.Mesh(
    ribbonGeometry(sweepCurve, (t) => 0.06 + 0.3 * Math.sin(Math.PI * t) ** 0.8, 160),
    goldMat,
  );
  ribbonSpin.add(sweep);

  /* ---------- coffee beans ---------- */

  const beanGeo = beanGeometry();
  const beanMat = new THREE.MeshStandardMaterial({
    map: beanTexture(),
    color: 0xffffff,
    roughness: 0.42,
    metalness: 0.08,
    envMapIntensity: 1.1,
  });

  const beanLayout = [
    [-1.95, 0.6, 0.85, 0.36],
    [1.85, 0.2, 0.7, 0.32],
    [-1.2, -0.5, 1.35, 0.3],
    [1.15, 1.4, 0.35, 0.26],
    [-0.85, 1.55, 0.15, 0.23],
    [2.25, 1.05, -1.4, 0.3],
    [-2.3, 1.35, -1.8, 0.28],
    [0.35, -0.45, 1.6, 0.3],
    [-1.55, 1.9, -0.6, 0.24],
    [1.6, -0.55, 1.15, 0.26],
    [2.5, 0.2, -2.4, 0.34],
    [-2.6, -0.2, -1.2, 0.3],
    [0.9, 2.0, -1.1, 0.22],
    [-0.35, -0.35, 1.05, 0.28],
    [1.35, 1.85, -1.9, 0.24],
    [-1.75, 0.15, -2.1, 0.26],
  ];

  const beanHolders = [];
  const beanMeshes = [];
  const beanList = isSmall() ? beanLayout.filter((_, i) => i % 2 === 0) : beanLayout;
  const spread = isSmall() ? 0.5 : 0.78;

  beanList.forEach(([x, y, z, s], i) => {
    const holder = new THREE.Group();
    holder.position.set(x * spread, y, z);
    const mesh = new THREE.Mesh(beanGeo, beanMat);
    mesh.scale.setScalar(s);
    mesh.rotation.set(Math.random() * TAU, Math.random() * TAU, Math.random() * TAU);
    holder.add(mesh);
    scene.add(holder);
    beanHolders.push(holder);
    beanMeshes.push({
      mesh,
      phase: Math.random() * TAU,
      speed: 0.35 + Math.random() * 0.45,
      tilt: 0.18 + Math.random() * 0.2,
      index: i,
    });
  });

  // out-of-focus beans in the foreground
  const bokehTex = bokehBeanTexture();
  // close to the lens: large, soft beans that frame the cup and sell the depth
  const bokehLayout = isSmall()
    ? [
      [-0.92, 1.55, 2.45, 1.55, 0.6],
      [0.86, -0.15, 2.35, 1.35, 0.5],
      [-0.78, 0.25, 2.3, 1.15, 0.42],
      [0.74, 1.95, 2.5, 1.25, 0.45],
    ]
    : [
      [-1.78, 1.82, 2.45, 2.0, 0.62],
      [1.5, 1.1, 2.35, 1.7, 0.5],
      [-1.45, 0.78, 2.3, 1.4, 0.42],
      [1.35, 2.25, 2.5, 1.3, 0.45],
    ];
  const bokehBeans = [];
  bokehLayout.forEach(([x, y, z, scale, opacity], i) => {
    const sprite = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: bokehTex,
        transparent: true,
        depthWrite: false,
        opacity,
        color: 0x8a5a2c,
      }),
    );
    sprite.position.set(x, y, z);
    sprite.scale.setScalar(scale);
    sprite.rotation.z = (i - 1.5) * 0.3;
    scene.add(sprite);
    bokehBeans.push(sprite);
  });

  /* ---------- ice cubes ---------- */

  const iceMat = new THREE.MeshPhysicalMaterial({
    color: 0xd7e8ff,
    metalness: 0,
    roughness: 0.06,
    transmission: 1,
    thickness: 0.4,
    ior: 1.31,
    transparent: true,
    envMapIntensity: 1.1,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    attenuationColor: new THREE.Color('#cfe4ff'),
    attenuationDistance: 2.4,
  });
  const iceGeo = new RoundedBoxGeometry(0.44, 0.44, 0.44, 3, 0.1);
  const iceLayout = [
    [-1.55, -0.05, 0.75, 0.9],
    [1.6, 0.55, 0.55, 0.8],
    [-0.95, 1.15, -0.35, 0.7],
    [1.25, -0.35, 1.0, 0.75],
    [0.2, 1.7, 0.15, 0.6],
    [-2.0, 0.95, -0.9, 0.65],
  ];
  const iceHolders = [];
  const iceMeshes = [];
  const iceList = isSmall() ? iceLayout.filter((_, i) => i % 2 === 0) : iceLayout;
  iceList.forEach(([x, y, z, s], i) => {
    const holder = new THREE.Group();
    holder.position.set(x * spread, y, z);
    const mesh = new THREE.Mesh(iceGeo, iceMat);
    mesh.scale.setScalar(s);
    mesh.rotation.set(Math.random() * TAU, Math.random() * TAU, Math.random() * TAU);
    holder.add(mesh);
    scene.add(holder);
    iceHolders.push(holder);
    iceMeshes.push({ mesh, phase: Math.random() * TAU, speed: 0.18 + Math.random() * 0.22, index: i });
  });

  /* ---------- state & loop ---------- */

  const state = {
    scroll: 0,
    scrollSmooth: 0,
    pointer: { x: 0, y: 0 },
    pointerSmooth: { x: 0, y: 0 },
    started: 0,
  };

  const clock = new THREE.Clock();
  const lookTarget = new THREE.Vector3();

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 0.9 ? 44 : 34;
    camera.updateProjectionMatrix();
  }

  function applyCamera(t, dt) {
    const p = state.scrollSmooth;
    const narrow = camera.aspect < 0.9;
    const baseZ = narrow ? 6.4 : 5.6;
    const zoom = narrow ? 1.2 : 1.8;

    camera.position.z = baseZ - zoom * THREE.MathUtils.smoothstep(p, 0, 0.62);
    camera.position.y = (narrow ? 2.7 : 2.9) - 0.5 * p + state.pointerSmooth.y * 0.22;
    camera.position.x = Math.sin(p * Math.PI * 0.9) * 0.5 + state.pointerSmooth.x * 0.34;
    lookTarget.set((narrow ? -0.1 : -0.5) + 0.04 * Math.sin(p * Math.PI), (narrow ? -0.55 : 0.5) - 0.1 * p, 0);
    camera.lookAt(lookTarget);

    halo.position.y = 0.9 + 0.2 * p;
    halo.material.opacity = 0.6 + 0.15 * Math.sin(t * 0.6);
  }

  function applyMotion(t) {
    const p = state.scrollSmooth;

    mugSpin.rotation.y = t * 0.16 + p * 0.85;
    mugSpin.rotation.z = Math.sin(t * 0.35) * 0.012;

    splashSpin.rotation.y = -t * 0.07 + p * 0.3;
    splashSpin.position.y = Math.sin(t * 0.8) * 0.02;

    ribbonSpin.rotation.y = t * 0.06 + p * 0.55;
    ribbonSpin.rotation.z = Math.sin(t * 0.3) * 0.02;

    for (const layer of steamLayers) {
      const { speed, phase, baseX, baseY } = layer.userData;
      layer.material.map.offset.y -= speed * 0.016;
      layer.material.opacity = 0.6 + 0.12 * Math.sin(t * 0.9 + phase);
      layer.position.x = baseX + Math.sin(t * 0.55 + phase) * 0.08;
      layer.position.y = baseY + Math.sin(t * 0.42 + phase) * 0.06;
      layer.quaternion.copy(camera.quaternion);
      layer.rotateZ(Math.sin(t * 0.4 + phase) * 0.06);
    }

    for (const bean of beanMeshes) {
      const { mesh, phase, speed, tilt } = bean;
      mesh.position.y = Math.sin(t * speed + phase) * 0.09;
      mesh.position.x = Math.cos(t * speed * 0.7 + phase) * 0.05;
      mesh.rotation.x += 0.0012 * tilt * 10;
      mesh.rotation.z += 0.0009 * tilt * 10;
    }

    for (const ice of iceMeshes) {
      const { mesh, phase, speed } = ice;
      mesh.rotation.x += speed * 0.006;
      mesh.rotation.y += speed * 0.008;
      mesh.position.y = Math.sin(t * speed + phase) * 0.07;
    }

    for (const sprite of bokehBeans) {
      const base = sprite.userData.baseY ?? (sprite.userData.baseY = sprite.position.y);
      sprite.position.y = base + Math.sin(t * 0.3 + sprite.position.x) * 0.06;
    }
  }

  function render() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    state.scrollSmooth += (state.scroll - state.scrollSmooth) * Math.min(1, dt * 4.2);
    state.pointerSmooth.x += (state.pointer.x - state.pointerSmooth.x) * Math.min(1, dt * 2.6);
    state.pointerSmooth.y += (state.pointer.y - state.pointerSmooth.y) * Math.min(1, dt * 2.6);

    applyCamera(t, dt);
    if (!reduceMotion) applyMotion(t);
    else {
      mugSpin.rotation.y = state.scrollSmooth * 0.85;
      ribbonSpin.rotation.y = state.scrollSmooth * 0.55;
    }

    renderer.render(scene, camera);
  }

  resize();
  window.addEventListener('resize', resize);
  renderer.setAnimationLoop(render);

  window.addEventListener('pointermove', (event) => {
    state.pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
    state.pointer.y = (event.clientY / window.innerHeight - 0.5) * -2;
  }, { passive: true });

  return {
    setScroll(value) {
      state.scroll = THREE.MathUtils.clamp(value, 0, 1);
    },
    // objects exposed for the intro choreography
    objects: {
      mugPivot,
      splashPivot,
      ribbonPivot,
      pedestal,
      steamGroup,
      steamLayers,
      beanHolders,
      iceHolders,
      bokehBeans,
      halo,
    },
    reduceMotion,
  };
}
