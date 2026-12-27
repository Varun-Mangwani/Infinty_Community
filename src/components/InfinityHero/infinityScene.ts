import * as THREE from "three";

// Strict monochrome chrome shades only
const SHADES = ["#ffffff", "#d4d4d8", "#71717a", "#e4e4e7", "#ffffff"];

const TAU = Math.PI * 2;

export interface InfinitySceneOptions {
  tilt?: number;
  speed?: number;
}

export interface InfinitySceneController {
  setTilt: (deg: number) => void;
  setSpeed: (v: number) => void;
  setPlaying: (v: boolean) => void;
  isPlaying: () => boolean;
  destroy: () => void;
}

// Figure-eight with depth, so the two strands pass over each other at the centre
class Infinity3D extends THREE.Curve<THREE.Vector3> {
  getPoint(u: number, out = new THREE.Vector3()) {
    const t = u * TAU,
      s = Math.sin(t),
      c = Math.cos(t),
      d = 1 + s * s;
    return out.set((3.1 * c) / d, (4.1 * s * c) / d, 0.62 * s);
  }
}

export function createInfinityScene(
  canvas: HTMLCanvasElement,
  opts: InfinitySceneOptions = {},
): InfinitySceneController {
  const host = canvas.parentElement as HTMLElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = {
    tilt: opts.tilt ?? 45,
    speed: opts.speed ?? 0.35,
    playing: !reduced,
  };

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

  // Studio environment built in code: a gradient dome and coloured softboxes (no image files)
  const env = new THREE.Scene();
  env.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(20, 32, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        vertexShader:
          "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
        fragmentShader:
          "varying vec3 p; void main(){ float h = normalize(p).y*.5+.5; vec3 c = mix(vec3(.02,.02,.02), vec3(.28,.28,.30), smoothstep(0.,.6,h)); c = mix(c, vec3(.96,.96,.98), smoothstep(.7,1.,h)); gl_FragColor = vec4(c,1.); }",
      }),
    ),
  );
  const box = (
    color: string,
    power: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
  ) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(power),
        side: THREE.DoubleSide,
      }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  box("#ffffff", 5, -6, 6, 6, 7, 3);
  box("#d4d4d8", 3.8, 9, 1, 3, 2.5, 9);
  box("#a1a1aa", 2.8, -9, -2, 1, 2, 8);
  box("#f4f4f5", 2.8, 2, -8, 4, 8, 2);
  box("#ffffff", 3, 4, 4, -9, 1.2, 10);
  box("#ffffff", 2.5, 0, 1, 11, 10, 0.7);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTarget = pmrem.fromScene(env, 0.02);
  scene.environment = envTarget.texture;

  // spin (world Y)  >  tilt (the 45 degree lean)  >  artwork
  const spin = new THREE.Group();
  const lean = new THREE.Group();
  spin.add(lean);
  scene.add(spin);

  const curve = new Infinity3D();
  const N = 600,
    M = 72;
  const frames = curve.computeFrenetFrames(N, true);
  const centres = Array.from({ length: N + 1 }, (_, i) => curve.getPoint(i / N));

  // Position on the twisting ribbon: i = along the loop, a = around the cross-section
  const surface = (i: number, a: number, grow: number, out: THREE.Vector3) => {
    const u = i / N;
    const twist = u * TAU * 2;
    const swell = 1 + 0.22 * Math.cos(u * TAU * 2);
    const ca = Math.cos(a),
      sa = Math.sin(a);
    const x = Math.sign(ca) * Math.pow(Math.abs(ca), 0.7) * 0.46 * swell * grow;
    const y = Math.sign(sa) * Math.pow(Math.abs(sa), 0.7) * 0.17 * swell * grow;
    const cx = x * Math.cos(twist) - y * Math.sin(twist);
    const cy = x * Math.sin(twist) + y * Math.cos(twist);
    return out
      .copy(centres[i])
      .addScaledVector(frames.normals[i], cx)
      .addScaledVector(frames.binormals[i], cy);
  };

  const positions: number[] = [],
    index: number[] = [],
    p = new THREE.Vector3();
  for (let i = 0; i <= N; i++) {
    for (let j = 0; j <= M; j++) {
      surface(i, (j / M) * TAU, 1, p);
      positions.push(p.x, p.y, p.z);
    }
  }
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < M; j++) {
      const a = i * (M + 1) + j,
        b = a + M + 1;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute(
    "color",
    new THREE.Float32BufferAttribute(new Float32Array(positions.length), 3),
  );
  geo.setIndex(index);
  geo.computeVertexNormals();

  const ribbonMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    metalness: 0.92,
    roughness: 0.16,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    emissive: "#18181b",
    emissiveIntensity: 0.25,
    envMapIntensity: 1.25,
  });
  lean.add(new THREE.Mesh(geo, ribbonMat));

  // Fine wires wrapping the ribbon
  const wireMats: THREE.MeshBasicMaterial[] = [];
  [0.35, 2.3, 4.1].forEach((angle, k) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < N; i += 2) {
      pts.push(surface(i, angle, 1.55 + k * 0.22, new THREE.Vector3()));
    }
    const tube = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(pts, true),
      600,
      0.008,
      6,
      true,
    );
    const mat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.75 - k * 0.15,
    });
    wireMats.push(mat);
    lean.add(new THREE.Mesh(tube, mat));
  });

  // Light particles streaming along the loop
  const COUNT = 1400;
  const seeds = Array.from({ length: COUNT }, () => ({
    u: Math.random(),
    r: 0.6 + Math.pow(Math.random(), 2) * 1.1,
    a: Math.random() * TAU,
    v: 0.008 + Math.random() * 0.018,
  }));
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3),
  );
  const dot = document.createElement("canvas");
  dot.width = dot.height = 64;
  const g = dot.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const dotTex = new THREE.CanvasTexture(dot);
  const dustMat = new THREE.PointsMaterial({
    size: 0.055,
    map: dotTex,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  dust.frustumCulled = false;
  lean.add(dust);

  const moveDust = (time: number) => {
    const attr = dustGeo.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    seeds.forEach((s, n) => {
      const f = ((s.u + time * s.v) % 1) * N,
        i = Math.floor(f),
        k = f - i;
      const a = s.a + time * 0.4;
      p.copy(centres[i])
        .lerp(centres[i + 1], k)
        .addScaledVector(frames.normals[i], Math.cos(a) * s.r)
        .addScaledVector(frames.binormals[i], Math.sin(a) * s.r);
      p.toArray(arr, n * 3);
    });
    attr.needsUpdate = true;
  };

  // Glow: soft additive light strung along the loop. Cheap, and keeps the canvas transparent.
  const haloLayer = (color: string, size: number, opacity: number, step: number) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < N; i += step) pts.push(centres[i]);
    const mat = new THREE.PointsMaterial({
      color,
      size,
      map: dotTex,
      opacity,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    lean.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(pts), mat));
    return mat;
  };
  const halos = [
    haloLayer("#a1a1aa", 1.5, 0.024, 3),
    haloLayer("#ffffff", 0.75, 0.032, 2),
  ];

  const stops = SHADES.map((c) => new THREE.Color(c));
  const col = geo.attributes.color as THREE.BufferAttribute,
    shade = new THREE.Color();
  for (let i = 0; i <= N; i++) {
    const f = (i / N) * (stops.length - 1),
      k = Math.min(Math.floor(f), stops.length - 2);
    shade.copy(stops[k]).lerp(stops[k + 1], f - k);
    for (let j = 0; j <= M; j++) col.setXYZ(i * (M + 1) + j, shade.r, shade.g, shade.b);
  }
  wireMats.forEach((m) => {
    m.color.set("#e4e4e7");
    m.blending = THREE.AdditiveBlending;
    m.depthWrite = false;
  });
  dustMat.color.set("#ffffff");

  // Drag to turn, with momentum. Vertical page scrolling still works on touch screens.
  let drag: { x: number; y: number } | null = null,
    velocity = 0,
    yaw = -0.35,
    pitch = 0,
    hoverX = 0,
    hoverY = 0;
  canvas.style.touchAction = "pan-y";
  canvas.style.cursor = "grab";
  const down = (e: PointerEvent) => {
    drag = { x: e.clientX, y: e.clientY };
    velocity = 0;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = "grabbing";
  };
  const move = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    hoverX = (e.clientX - r.left) / r.width - 0.5;
    hoverY = (e.clientY - r.top) / r.height - 0.5;
    if (!drag) return;
    velocity = (e.clientX - drag.x) * 0.008;
    yaw += velocity;
    pitch = THREE.MathUtils.clamp(pitch + (e.clientY - drag.y) * 0.005, -0.9, 0.9);
    drag = { x: e.clientX, y: e.clientY };
  };
  const up = () => {
    drag = null;
    canvas.style.cursor = "grab";
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") yaw -= 0.2;
    else if (e.key === "ArrowRight") yaw += 0.2;
    else return;
    e.preventDefault();
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("keydown", key);

  const resize = () => {
    const w = host.clientWidth || 1,
      h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const wide = w > 860;
    // Fit the loop into its share of the screen: right side on desktop, upper part on phones
    const shareW = wide ? 0.6 : 0.98,
      shareH = wide ? 0.82 : 0.56;
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.z = Math.max(
      3.4 / (half * camera.aspect * shareW),
      3.4 / (half * shareH),
    );
    camera.setViewOffset(w, h, wide ? -w * 0.19 : 0, wide ? 0 : h * 0.17, w, h);
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  let last = performance.now(),
    time = 0,
    leanNow = THREE.MathUtils.degToRad(state.tilt);
  renderer.setAnimationLoop((now) => {
    const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
    last = now;
    if (state.playing) {
      time += dt;
      if (!drag) yaw += state.speed * dt;
    }
    if (!drag) {
      yaw += velocity;
      velocity *= 0.93;
      pitch *= 0.97;
    }
    leanNow += (THREE.MathUtils.degToRad(state.tilt) - leanNow) * 0.12;
    spin.rotation.y = yaw;
    spin.rotation.x = pitch + hoverY * 0.12;
    spin.position.y = Math.sin(time * 0.8) * 0.07;
    lean.rotation.z = leanNow;
    camera.position.x += (hoverX * 0.5 - camera.position.x) * 0.04;
    camera.lookAt(0, 0, 0);
    moveDust(time);
    halos[0].opacity = 0.034 + Math.sin(time * 1.4) * 0.009;
    renderer.render(scene, camera);
  });

  const disposeObject = (obj: THREE.Object3D) => {
    const mesh = obj as THREE.Mesh;
    mesh.geometry?.dispose?.();
    if (Array.isArray(mesh.material)) {
      mesh.material.forEach((m) => m.dispose?.());
    } else {
      mesh.material?.dispose?.();
    }
  };

  return {
    setTilt: (deg: number) => {
      state.tilt = deg;
    },
    setSpeed: (v: number) => {
      state.speed = v;
    },
    setPlaying: (v: boolean) => {
      state.playing = v;
    },
    isPlaying: () => state.playing,
    destroy() {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("keydown", key);
      scene.traverse(disposeObject);
      env.traverse(disposeObject);
      dotTex.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
