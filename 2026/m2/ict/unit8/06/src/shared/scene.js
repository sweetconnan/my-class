import * as T from "three";
import { L, PROFILE, SPOTS, COM } from "./phys.js";
import SEA from "./sea.jpg";
const V = (x, y, z) => new T.Vector3(x, y, z);
export const std = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .45, metalness: 0, ...o });
export const cv = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

export function wood(base, dark, marks) {
  return cv(512, 2048, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const n = 13, pw = w / n; let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) {
      let y = -rnd() * 400;
      while (y < h) { const l = 300 + rnd() * 500; g.fillStyle = `rgba(${dark},${.04 + rnd() * .16})`; g.fillRect(i * pw, y, pw, l); g.fillStyle = `rgba(${dark},.35)`; g.fillRect(i * pw, y, pw, 2); y += l; }
      g.fillStyle = `rgba(${dark},.3)`; g.fillRect(i * pw, 0, 1.5, h);
      for (let k = 0; k < 26; k++) { g.fillStyle = `rgba(${dark},${.05 + rnd() * .08})`; g.fillRect((i + rnd()) * pw, rnd() * h, 1.2, 60 + rnd() * 160); }
    }
    if (marks) { /* 레인 화살표 일곱 개 (진짜 레인에도 있어요) */
      g.fillStyle = "#12406f";
      for (let i = -3; i <= 3; i++) { const x = w / 2 + i * w / 8, y = h * .62 + Math.abs(i) * 34; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 13, y + 62); g.lineTo(x, y + 46); g.lineTo(x - 13, y + 62); g.fill(); }
      for (let i = -3; i <= 3; i++) if (i) { g.beginPath(); g.ellipse(w / 2 + i * w / 8, h * .86, 6, 12, 0, 0, 7); g.fill(); }
    }
  });
}
export function pinGeo() { const p = PROFILE.map(([r, y]) => new T.Vector2(r, y - COM)); const c = new T.SplineCurve(p).getPoints(44).map(v => new T.Vector2(Math.max(0, v.x), v.y)); return new T.LatheGeometry([new T.Vector2(0, -COM), ...c], 28); }
const pinTex = () => cv(64, 512, (g, w, h) => { g.fillStyle = "#fffdf6"; g.fillRect(0, 0, w, h); g.fillStyle = "#e5383b"; g.fillRect(0, h * .235, w, h * .022); g.fillRect(0, h * .285, w, h * .022); });

/* 화분: 잎마다 흙에서 줄기가 올라와 바깥으로 휘어져요 */
export function plant(p, x, z, k = 1) {
  const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(k); p.add(g); const put = (geo, m, y) => { const o = new T.Mesh(geo, m); o.position.y = y; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const pot = std("#f6efe4", { roughness: .5 }); put(new T.LatheGeometry([[0, 0], [.15, 0], [.165, .015], [.225, .36], [.25, .365], [.255, .42], [.225, .425], [.215, .37], [0, .37]].map(a => new T.Vector2(...a)), 40), pot, 0); put(new T.CylinderGeometry(.214, .214, .02, 32), std("#5b3a22", { roughness: 1 }), .385);
  const mats = ["#2f8a4c", "#3f9f5a", "#54b06a"].map(c => new T.MeshStandardMaterial({ color: c, roughness: .55, side: T.DoubleSide })), N = 18, W = 4;
  for (let i = 0; i < 17; i++) {
    const r = i / 16, a = i * 2.399, out = .1 + r * .42, top = 1.12 - r * .42, w = .06 + (i % 3) * .008, b = new T.CubicBezierCurve3(new T.Vector3(Math.cos(a) * .05, 0, 0), new T.Vector3(out * .15, top * .45, 0), new T.Vector3(out * .55, top * .95, 0), new T.Vector3(out, top * (.86 - r * .3), 0));
    const P = [], I = [], t3 = new T.Vector3(), q = new T.Vector3(); for (let u = 0; u <= N; u++) { const t = u / N; b.getPoint(t, q); b.getTangent(t, t3); const wd = t < .3 ? .009 + .012 * t / .3 : .021 + w * Math.pow(Math.sin(Math.min(1, (t - .3) / .7) * Math.PI), .75) * (1 - .15 * t), wt = t > .985 ? .001 : wd; for (let v = 0; v <= W; v++) { const e = v / W * 2 - 1, f = Math.abs(e) * wt * .38; P.push(q.x - t3.y * f, q.y + t3.x * f, e * wt); if (u < N && v < W) { const n = u * (W + 1) + v; I.push(n, n + 1, n + W + 1, n + 1, n + W + 2, n + W + 1); } } }
    const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeVertexNormals(); const m = put(geo, mats[i % 3], .385); m.rotation.y = -a; }
  return g;
}
const glowTex = () => cv(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(.25, "rgba(255,255,255,.45)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
export const slats = () => cv(1024, 256, (g, w, h) => { let s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; const n = 32, pw = w / n; for (let i = 0; i < n; i++) { const q = g.createLinearGradient(i * pw, 0, (i + 1) * pw, 0), l = 40 + rnd() * 10; q.addColorStop(0, `hsl(27,48%,${l + 9}%)`); q.addColorStop(.62, `hsl(26,46%,${l}%)`); q.addColorStop(.74, `hsl(24,45%,${l - 14}%)`); q.addColorStop(.76, "#2b170b"); q.addColorStop(1, "#2b170b"); g.fillStyle = q; g.fillRect(i * pw, 0, pw + 1, h); for (let k = 0; k < 7; k++) { g.fillStyle = "rgba(70,34,10,.13)"; g.fillRect((i + rnd() * .7) * pw, rnd() * h, 1.3, 40 + rnd() * 120); } } });

export function build(canvas) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const s = new T.Scene(); s.background = new T.Color("#17375c");
  /* 반사용 환경: 따뜻한 천장 불빛과 창문 빛 */
  { const e = new T.Scene(); e.background = new T.Color("#7d8fa3"); const B = (c, k, x, y, z, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); e.add(m); }; for (let i = 0; i < 4; i++) B("#fff1d8", 7, 0, 5, -6 + i * 4, 5, .1, .7); B("#cfe9ff", 3, 0, 1.6, -9, 9, 3, .1); B("#c99a63", .6, 0, -2, 0, 20, .1, 20); B("#fff6e8", 4, -5, 2.2, 6, .1, 2, 2); B("#fff6e8", 4, 5, 2.2, 6, .1, 2, 2); const g = new T.PMREMGenerator(r); s.environment = g.fromScene(e, .035).texture; s.environmentIntensity = .62; }
  const cam = new T.PerspectiveCamera(42, 1, .1, 60);
  s.add(new T.HemisphereLight("#fff4e2", "#b98a5c", 1.15));
  const sun = new T.DirectionalLight("#fff0d6", 1.75); sun.position.set(2.2, 6, 3.5); sun.target.position.set(0, 0, -3.8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -4.2, right: 4.2, top: 7, bottom: -7, near: 1, far: 16 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 5; s.add(sun, sun.target);
  const fill = new T.DirectionalLight("#fff6ea", 1.15); fill.position.set(-1.6, 2.4, -5); fill.target.position.set(-.4, .5, 1); s.add(fill, fill.target);
  const deck = new T.SpotLight("#fff7ea", 30, 7, .8, .6, 1.6); deck.position.set(0, 2.6, -6.2); deck.target.position.set(0, .1, -8.5); s.add(deck, deck.target);

  const add = (g, m, x, y, z, sh = 2, low) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.receiveShadow = !!(sh & 2); o.castShadow = !!(sh & 1); if (low) o.layers.set(1); s.add(o); return o; };
  cam.layers.enable(1);
  const lit = (c, k = 1) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), toneMapped: false });
  const gt = glowTex(), glow = (c, x, y, z, w, h, o = .5) => { const m = new T.Sprite(new T.SpriteMaterial({ map: gt, color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false })); m.position.set(x, y, z); m.scale.set(w, h, 1); s.add(m); return m; };

  /* 바닥에 비치는 모습: 거울 자리에서 한 번 더 그려서 마루에 옅게 섞어요 */
  const rt = new T.WebGLRenderTarget(640, 360, { type: T.HalfFloatType }), vc = new T.PerspectiveCamera(), tm = { value: new T.Matrix4() }, rk = { value: 1 }, rtx = { value: rt.texture }, bias = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  const shine = (m, k) => { m.onBeforeCompile = h => { h.uniforms.rtx = rtx; h.uniforms.rtm = tm; h.uniforms.rk = rk; h.vertexShader = h.vertexShader.replace("#include <common>", "#include <common>\nuniform mat4 rtm; varying vec4 vRt; varying vec3 vWp;").replace("#include <project_vertex>", "#include <project_vertex>\nvec4 wq = modelMatrix * vec4(transformed, 1.); vWp = wq.xyz; vRt = rtm * wq;"); h.fragmentShader = h.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D rtx; uniform float rk; varying vec4 vRt; varying vec3 vWp;").replace("#include <opaque_fragment>", `vec2 ru = vRt.xy / vRt.w; float rd = .0035; vec3 rc = texture2D(rtx, ru).rgb * .28; for (int i = 0; i < 6; i++) { float a = float(i) * 1.047; rc += min(vec3(2.), texture2D(rtx, ru + vec2(cos(a), sin(a) * 2.2) * rd).rgb) * .12; } float fr = pow(1. - max(0., dot(normalize(cameraPosition - vWp), vec3(0., 1., 0.))), 2.5); outgoingLight = mix(outgoingLight, rc, rk * ${k.toFixed(2)} * (.16 + .7 * fr) * step(-.02, vWp.y));\n#include <opaque_fragment>`); }; return m; };
  const mirror = () => { if (!rk.value) return; const p = cam.position; vc.fov = cam.fov; vc.aspect = cam.aspect; vc.near = .1; vc.far = 60; vc.updateProjectionMatrix(); vc.position.set(p.x, -p.y, p.z); vc.up.set(0, -1, 0); const d = new T.Vector3(); cam.getWorldDirection(d); vc.lookAt(p.x + d.x, -p.y - d.y, p.z + d.z); vc.updateMatrixWorld(); tm.value.copy(bias).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse); const a = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setRenderTarget(rt); r.render(s, vc); r.setRenderTarget(null); r.shadowMap.autoUpdate = a; };
  const mirrorSize = (w, h) => rt.setSize(Math.max(64, Math.round(w * .5)), Math.max(64, Math.round(h * .5)));

  const hw = L.w / 2, len = 0 - L.end, mid = L.end / 2, STEP = L.w + L.gut * 2 + .3;
  const laneM = shine(std("#fff", { map: wood("#edc48c", "120,66,20", true), roughness: .2 }), 1), sideM = shine(std("#fff", { roughness: .22, map: wood("#e6b67a", "120,66,20", false) }), .9), appT = wood("#d9a263", "100,52,16"); appT.wrapS = appT.wrapT = T.RepeatWrapping; appT.repeat.set(5, 1.4);
  const guM = new T.MeshStandardMaterial({ color: "#3b4654", roughness: .35, metalness: .35, side: T.DoubleSide }), capM = std("#f6efe4", { roughness: .35 });
  for (const k of [-2, -1, 0, 1, 2]) {
    const X = k * STEP; add(new T.BoxGeometry(L.w, .1, len), k ? sideM : laneM, X, -.05, mid, 2, 1);
    for (const d of [-1, 1]) {
      const g = new T.CylinderGeometry(L.gut / 2, L.gut / 2, len, 16, 1, true, -Math.PI / 2, Math.PI); g.rotateX(Math.PI / 2); add(g, guM, X + d * (hw + L.gut / 2), 0, mid, 2, 1);
      add(new T.BoxGeometry(.15, .12, len), capM, X + d * (hw + L.gut + .075), 0, mid, 2, 1);
      add(new T.BoxGeometry(.022, .012, len), lit(k ? "#6fc3f2" : "#ffd97a"), X + d * (hw + L.gut + .075), .064, mid, 0, 1);
    }
  }
  add(new T.BoxGeometry(12, .1, 7), shine(std("#fff", { map: appT, roughness: .25 }), 1), 0, -.05, 3.5, 2, 1);
  add(new T.BoxGeometry(12, .012, .05), std("#1f78c1"), 0, .003, .02, 2, 1);

  /* 뒤쪽: 통영 바다가 보이는 큰 창 */
  add(new T.BoxGeometry(12, 1.6, .1), std("#10233b", { roughness: .9 }), 0, .3, L.pit - .02);
  add(new T.BoxGeometry(12, .06, 1.1), std("#10233b"), 0, -.33, (L.end + L.pit) / 2, 2, 1);
  const sea = new T.TextureLoader().load(SEA); sea.colorSpace = T.SRGBColorSpace; sea.anisotropy = 8;
  const wz = -7.56, ww = 5.3, wh = 2.1, wy = .74 + wh / 2; add(new T.PlaneGeometry(ww, wh), new T.MeshBasicMaterial({ map: sea, toneMapped: false }), 0, wy, wz + .03, 0);
  const fr = std("#fbf7ef", { roughness: .4 }); for (const x of [-ww / 2, ww / 2]) add(new T.BoxGeometry(.11, wh + .18, .16), fr, x, wy, wz + .06); for (const x of [-ww / 6, ww / 6]) add(new T.BoxGeometry(.045, wh, .1), fr, x, wy, wz + .06); for (const y of [wy - wh / 2, wy + wh / 2]) add(new T.BoxGeometry(ww + .11, .1, .18), fr, 0, y, wz + .07);
  const st = slats(); st.wrapS = st.wrapT = T.RepeatWrapping; const slat = (rx, ry = 1) => { const t = st.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return std("#fff", { map: t, roughness: .6 }); };
  const bw = 3.4; for (const d of [-1, 1]) add(new T.BoxGeometry(bw, 3.4, .1), slat(1.5), d * (ww / 2 + bw / 2 + .05), .68 + 1.7, wz);
  add(new T.BoxGeometry(12, .09, .12), lit("#ffd97a", 1.1), 0, .665, wz + .06, 0); glow("#ffc861", 0, .62, wz + .16, 11, .7, .3);
  add(new T.BoxGeometry(12, 1.3, .1), slat(5), 0, wy + wh / 2 + .7, wz);
  /* 물결 모양 불빛 두 줄 */
  for (const d of [-1, 1]) for (const [c, y, a] of [["#ffd23f", 1.95, 0], ["#8fd8ff", 1.7, 1.2]]) { const pts = []; for (let i = 0; i <= 30; i++) pts.push(V(i / 30 * 1.7 - .85, Math.sin(i / 30 * Math.PI * 4 + a) * .085, 0)); const m = add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 70, .022, 8), lit(c, 1.15), d * 3.85, y, wz + .12, 0); m.castShadow = false; glow(c, d * 3.85, y, wz + .2, 2.4, .6, .28); }
  /* 양옆 벽: 아래는 바다색, 위는 나무, 사이에 불빛 */
  for (const d of [-1, 1]) {
    const w = add(new T.BoxGeometry(.1, 1.15, 22), std("#2c74ac", { roughness: .75 }), d * 5.05, .55, -1.6); const u = add(new T.BoxGeometry(.1, 3.2, 22), slat(9), d * 5.05, 2.75, -1.6); u.material.map.rotation = 0;
    add(new T.BoxGeometry(.06, .05, 22), lit("#ffe0a0"), d * 4.98, 1.15, -1.6, 0); for (let i = 0; i < 7; i++) { const z = 5 - i * 2; const L1 = add(new T.SphereGeometry(.13, 24, 18), lit("#fff0cf", 1.1), d * 4.86, 2.05, z, 0); add(new T.CylinderGeometry(.03, .03, .14), capM, d * 4.93, 2.05, z, 0).rotation.z = Math.PI / 2; glow("#ffcf7a", d * 4.8, 2.05, z, 1.5, 1.5, .42); L1.renderOrder = 1; }
  }
  /* 천장: 밝은 판과 나무 보, 동그란 등 */
  add(new T.BoxGeometry(12, .1, 24), std("#efe6d8", { roughness: 1 }), 0, 3.75, -1.6, 0);
  for (let i = 0; i < 8; i++) { const z = 6 - i * 2.05; add(new T.BoxGeometry(12, .22, .2), std("#a8703f", { roughness: .7 }), 0, 3.6, z, 0); if (i > 1) for (const x of [-2.9, 0, 2.9]) { const q = add(new T.CylinderGeometry(.34, .34, .05, 36), lit("#fff4dc", 1.15), x, 3.6, z + 1, 0); q.castShadow = false; glow("#ffe2ad", x, 3.55, z + 1, 1.9, 1.1, .32); } }
  /* 굴리는 곳 뒤쪽(앞모습을 비출 때 보이는 곳): 벽, 의자, 화분 */
  add(new T.BoxGeometry(12, 1.1, .1), std("#2c74ac", { roughness: .75 }), 0, .55, 6.4); add(new T.BoxGeometry(12, 3, .1), slat(5), 0, 2.6, 6.4); add(new T.BoxGeometry(12, .05, .06), lit("#ffe0a0"), 0, 1.12, 6.33, 0);
  { const seat = std("#ffd23f", { roughness: .6 }), wd = std("#a8703f", { roughness: .5 }); for (const x of [-3, -.4, 2.2]) { const b = add(new T.CapsuleGeometry(.17, 1.7, 8, 20), seat, x, .42, 5.5, 3); b.rotation.z = Math.PI / 2; b.scale.z = 1.5; const c = add(new T.CapsuleGeometry(.12, 1.75, 8, 20), seat, x, .8, 5.85, 3); c.rotation.z = Math.PI / 2; c.scale.x = 1.7; add(new T.BoxGeometry(1.8, .28, .4), wd, x, .14, 5.55, 3); }
    for (const [x, z] of [[-4.3, 4.9], [3.95, 4.9]]) plant(s, x, z, 1.15); }
  /* 공 받침대와 색색 공 */
  { const x = -2.35, z = .95, wd = std("#a8703f", { roughness: .45 }); add(new T.BoxGeometry(.42, .09, 1.75), wd, x, .43, z, 3); for (const q of [-.7, .7]) add(new T.BoxGeometry(.34, .4, .1), std("#f6efe4"), x, .2, z + q, 3); for (const q of [-.17, .17]) { const m = add(new T.CapsuleGeometry(.022, 1.7, 6, 12), capM, x + q, .5, z, 3); m.rotation.x = Math.PI / 2; }
    ["#1f78c1", "#e0457f", "#1f9a4c", "#7046d0", "#e86f0c", "#8aa0b8"].forEach((c, i) => add(new T.SphereGeometry(.12, 32, 24), new T.MeshPhysicalMaterial({ color: c, roughness: .12, clearcoat: 1 }), x, .585, z - .66 + i * .265, 3)); }

  /* 핀 */
  const pg = pinGeo(), pm = std("#fff", { map: pinTex(), roughness: .18 });
  const still = new T.InstancedMesh(pg, pm, 40), M = new T.Matrix4(); let n = 0;
  for (const k of [-2, -1, 1, 2]) SPOTS.forEach(([x, z]) => still.setMatrixAt(n++, M.makeTranslation(x + k * STEP, COM, z))); still.castShadow = false; s.add(still);
  const pins = SPOTS.map(() => { const o = new T.Mesh(pg, pm); o.castShadow = o.receiveShadow = true; s.add(o); return o; });
  /* 핀 정리 기계: 쓸어 내는 막대와 핀을 잡는 집게판 (쉴 때는 가림판 뒤에 숨어 있어요) */
  const bar = new T.Group(); { const W = L.w + L.gut * 2, blue = std("#1f78c1", { roughness: .3 }), y = std("#ffd23f", { roughness: .4 }), steel = new T.MeshStandardMaterial({ color: "#cfd6dd", roughness: .25, metalness: .6 }); const m = (g, k, x, yy, z = 0) => { const o = new T.Mesh(g, k); o.position.set(x, yy, z); o.castShadow = o.receiveShadow = true; bar.add(o); };
    m(new T.BoxGeometry(W, .24, .055), blue, 0, .16); m(new T.BoxGeometry(W, .045, .062), y, 0, .17); for (const d of [-1, 1]) { m(new T.BoxGeometry(L.gut - .05, .12, .05), blue, d * (hw + L.gut / 2), -.01); m(new T.BoxGeometry(.05, 1.5, .05), steel, d * (W / 2 - .03), .9); } bar.position.set(0, 1, -7.7); s.add(bar); }
  const table = new T.Group(), cups = []; { const m = new T.Mesh(new T.BoxGeometry(L.w + .34, .09, 1.2), std("#2b5f92", { roughness: .4 })); m.position.y = .5; const e = new T.Mesh(new T.BoxGeometry(L.w + .35, .025, 1.21), std("#ffd23f")); e.position.y = .465; m.castShadow = true; table.add(m, e); const cg = new T.CylinderGeometry(.052, .046, .14, 24, 1, true), cm = std("#f3f5f7", { roughness: .35, side: T.DoubleSide }); SPOTS.forEach(([x, z]) => { const c = new T.Mesh(cg, cm); c.position.set(x, .39, z - (L.head - .4)); c.castShadow = true; table.add(c); cups.push(c); }); table.position.set(0, .8, L.head - .4); s.add(table); }
  /* 도랑 막이 */
  const rails = new T.Group(); for (const d of [-1, 1]) { const m = new T.Mesh(new T.CapsuleGeometry(.035, 7.1, 6, 12), std("#ffd23f", { roughness: .3 })); m.rotation.x = Math.PI / 2; m.position.set(d * (hw + .03), .16, -3.7); m.castShadow = true; rails.add(m); for (let i = 0; i < 6; i++) { const p = new T.Mesh(new T.CylinderGeometry(.018, .018, .17), capM); p.position.set(d * (hw + .03), .07, -.4 - i * 1.32); rails.add(p); } } s.add(rails);
  /* 공 */
  const ballM = new T.MeshPhysicalMaterial({ color: "#1f78c1", roughness: .12, clearcoat: 1, clearcoatRoughness: .05 });
  const ball = new T.Mesh(new T.SphereGeometry(L.ballR, 40, 28), ballM); ball.castShadow = true; s.add(ball);
  { const h = std("#0b1b30", { roughness: .9 }); [[-.022, .09], [.022, .09], [0, .052]].forEach(([x, z]) => { const m = new T.Mesh(new T.CircleGeometry(.012, 16), h); const p = V(x, Math.sqrt(1 - (x * x + z * z) / L.ballR ** 2) * L.ballR, z - .07 + .0).setLength(L.ballR + .0008); m.position.copy(p); m.lookAt(p.clone().multiplyScalar(2)); ball.add(m); }); }
  /* 조준 화살표 */
  const aim = new T.Group(), aimM = new T.MeshBasicMaterial({ color: "#e5383b", transparent: true, opacity: .92, depthWrite: false, toneMapped: false });
  const dots = []; for (let i = 0; i < 13; i++) { const m = new T.Mesh(new T.CircleGeometry(.05, 20), aimM); m.rotation.x = -Math.PI / 2; aim.add(m); dots.push(m); }
  const sh = new T.Shape(); sh.moveTo(0, 1.15); sh.lineTo(.3, .12); sh.lineTo(0, .34); sh.lineTo(-.3, .12); const head = new T.Mesh(new T.ShapeGeometry(sh), aimM); head.rotation.order = "YXZ"; head.rotation.x = -Math.PI / 2; aim.add(head); s.add(aim);
  const setAim = (x, tx) => { const a = Math.atan2(tx - x, -L.head); dots.forEach((d, i) => { const k = i < 7 ? .05 + i * .055 : .62 + (i - 7) * .055; d.position.set(x + (tx - x) * k, .008, L.head * k); d.scale.setScalar(1 - i * .012); }); const k = .44; head.position.set(x + (tx - x) * k, .01, L.head * k); head.rotation.y = -a; };
  /* 꽃가루 */
  const CN = 220, conf = new T.InstancedMesh(new T.PlaneGeometry(.05, .08), new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false }), CN), cp = []; conf.frustumCulled = false; conf.visible = false;
  for (let i = 0; i < CN; i++) { cp.push({ p: V(0, -9, 0), v: V(0, 0, 0), r: Math.random() * 9 }); conf.setColorAt(i, new T.Color(["#ffd23f", "#e5383b", "#2f93d6", "#43b36b", "#ffffff", "#a978e0"][i % 6])); } s.add(conf);
  const burst = (x, y, z) => { conf.visible = true; cp.forEach(c => { c.p.set(x + (Math.random() - .5) * 1.4, y, z + (Math.random() - .5) * .6); c.v.set((Math.random() - .5) * 3, 1.5 + Math.random() * 3, (Math.random() - .5) * 2.4); }); };
  const O = new T.Object3D(); const confetti = dt => { if (!conf.visible) return; let any = false; cp.forEach((c, i) => { c.v.y -= 4.5 * dt; c.v.multiplyScalar(1 - 1.1 * dt); c.p.addScaledVector(c.v, dt); c.r += dt * 7; if (c.p.y > -.2) any = true; O.position.copy(c.p); O.rotation.set(c.r, c.r * .7, 0); O.updateMatrix(); conf.setMatrixAt(i, O.matrix); }); conf.instanceMatrix.needsUpdate = true; if (!any) conf.visible = false; };
  return { r, s, cam, mirror, mirrorSize, refl: rk, sun, pins, bar, table, cups, rails, ball, ballM, aim, setAim, burst, confetti, drop: drop(s) };
}

/* ---------- 물방울 친구 ---------- */
export function drop(scene) {
  const H = 1.04, base = .2;
  /* 표지 그림의 몸매: 아래는 공처럼 통통하고 위는 오목하게 뾰족해요 */
  const prof = new T.SplineCurve([[0, 0], [.1, .004], [.205, .042], [.295, .122], [.347, .232], [.364, .35], [.354, .46], [.322, .56], [.272, .655], [.214, .742], [.153, .826], [.097, .9], [.054, .957], [.028, .985], [0, 1]].map(p => new T.Vector2(p[0] * H * 1.04, p[1] * H))).getPoints(110); prof[0].x = prof[110].x = 0;
  const rad = y => { for (let i = 1; i < prof.length; i++) if (prof[i].y >= y) { const a = prof[i - 1], b = prof[i], k = (y - a.y) / (b.y - a.y || 1); return Math.max(0, a.x + (b.x - a.x) * k); } return 0; };
  const skin = new T.MeshPhysicalMaterial({ color: "#4aa8e8", roughness: .36, clearcoat: .45, clearcoatRoughness: .32, sheen: .5, sheenRoughness: .5, sheenColor: new T.Color("#cfeaff") });
  const white = std("#fbfbf8", { roughness: .55 }), off = std("#e3e4e0", { roughness: .7 }), black = new T.MeshPhysicalMaterial({ color: "#07080c", roughness: .06, clearcoat: 1 });
  const cloth = cv(512, 128, (g, w, h) => { g.fillStyle = "#f5c12b"; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const x = Math.random() * w, y = Math.random() * h; g.fillStyle = Math.random() < .5 ? "#ffdb5e90" : "#d79a1090"; g.fillRect(x, y, 2.2, 3.2); } }); cloth.wrapS = T.RepeatWrapping; cloth.repeat.set(3, 1);
  const yel = std("#fff", { map: cloth, bumpMap: cloth, bumpScale: 2.2, roughness: .95 });
  const root = new T.Group(), hips = new T.Group(), body = new T.Group(); root.add(hips); hips.position.y = base; hips.add(body); scene.add(root);
  const mk = (g, m, p, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
  mk(new T.LatheGeometry(prof, 72), skin, body);
  let band; const face = [];
  /* 머리띠: 도톰한 수건 천, 살짝 기울게 */
  { const N = 72, M = 14, P = [], U = [], I = [], y0 = .615 * H, h = .118 * H, tilt = .13;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const a = i / N * Math.PI * 2, t = j / M, e = Math.sin(t * Math.PI), y1 = y0 + t * h, x0 = Math.cos(a), yy = y1 + x0 * rad(y1) * tilt, r = rad(yy) + .004 + .026 * Math.pow(e, .38); P.push(x0 * r, yy, Math.sin(a) * r); U.push(i / N, t); if (i < N && j < M) { const k = i * (M + 1) + j; I.push(k, k + 1, k + M + 1, k + 1, k + M + 2, k + M + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); yel.side = T.DoubleSide; band = mk(g, yel, body); }
  /* 얼굴 (앞쪽은 -z). 겉면을 따라 붙여요 */
  const spot = (x, y, lift) => { const R = rad(y); return new T.Vector3(x, y, -Math.sqrt(Math.max(0, R * R - x * x)) - lift); };
  const norm = (x, y) => { const e = .01, a = spot(x + e, y, 0).sub(spot(x - e, y, 0)), b = spot(x, y + e, 0).sub(spot(x, y - e, 0)); const n = a.cross(b).normalize(); return n.z > 0 ? n.negate() : n; };
  const eyes = [-1, 1].map(d => { const g = new T.Group(), x = d * .165, y = .475; g.position.copy(spot(x, y, -.006)); g.lookAt(g.position.clone().add(norm(x, y))); body.add(g); const e = mk(new T.SphereGeometry(.05, 32, 24), black, g); e.scale.set(1, 1.3, .55); e.castShadow = false; const w = new T.MeshBasicMaterial({ color: "#fff", toneMapped: false }); const a = mk(new T.SphereGeometry(.0145, 14, 12), w, g, -.013, .028, .0235); a.scale.z = .5; a.castShadow = false; const b = mk(new T.SphereGeometry(.006, 10, 8), w, g, .017, -.022, .025); b.castShadow = false; return g; });
  const wrap = (g, y0, lift) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = spot(-p.getX(i), y0 + p.getY(i), lift); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };
  /* 면이 휘어지도록 잘게 나눈 모양 */
  const patch = (f, n = 26) => { const P = [], I = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= 10; j++) { const u = i / n, [t, b, x] = f(u); P.push(x, b + (t - b) * j / 10, 0); if (i < n && j < 10) { const k = i * 11 + j; I.push(k, k + 1, k + 11, k + 1, k + 12, k + 11); } } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; };
  const mc = (c, r = .7) => new T.MeshStandardMaterial({ color: c, roughness: r, side: T.DoubleSide });
  const W = .098, mth = u => { const x = (u * 2 - 1) * W, q = u * 2 - 1; return [.012 * Math.sin(u * Math.PI) - .012 + .014 * q * q, -.118 * Math.pow(Math.max(0, 1 - q * q), .62), x]; };
  face.push(mk(wrap(patch(mth, 34), .405, .003), mc("#4a0f16"), body)); face[0].castShadow = false;
  mk(wrap(patch(u => { const q = u * 2 - 1, k = Math.sqrt(Math.max(0, 1 - q * q)); return [-.085 + .03 * k, -.085 - .027 * k, q * .056]; }), .405, .006), mc("#ee6f78", .4), body).castShadow = false; face.push(body.children[body.children.length - 1]);
  const ck = cv(128, 128, g => { const q = g.createRadialGradient(64, 64, 4, 64, 64, 62); q.addColorStop(0, "rgba(255,125,150,.75)"); q.addColorStop(.5, "rgba(255,125,150,.5)"); q.addColorStop(1, "rgba(255,125,150,0)"); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
  [-1, 1].forEach(d => { const g = new T.PlaneGeometry(.12, .1, 10, 10); const u = g.attributes.position; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) + d * .228); const m = mk(wrap(g, .39, .004), new T.MeshBasicMaterial({ map: ck, transparent: true, depthWrite: false, side: T.DoubleSide }), body); m.castShadow = false; });
  /* 팔: 관절(어깨·팔꿈치)은 뼈대, 겉은 말랑하게 이어진 한 덩어리 */
  const UP = .185, LO = .165, SEG = 16, RING = 16;
  const arm = d => {
    const sh = new T.Group(); sh.position.set(d * .372, .425, 0); body.add(sh); const el = new T.Group(); el.position.y = -UP; sh.add(el); const h = new T.Group(); h.position.y = -LO; el.add(h);
    const pm = mk(new T.SphereGeometry(.068, 28, 22), skin, h, 0, -.02, 0); pm.scale.set(.86, 1.05, 1);
    [[-.036, -.5], [0, 0], [.036, .5]].forEach(([z, r], i) => { const f = mk(new T.CapsuleGeometry(.0235, .042, 8, 14), skin, h, 0, -.088 + (i === 1 ? -.006 : 0), z); f.rotation.x = r * -.55; });
    const th = mk(new T.CapsuleGeometry(.0225, .036, 8, 14), skin, h, -d * .02, -.03, -.066); th.rotation.x = .95;
    const g = new T.BufferGeometry(), P = new Float32Array((SEG + 1) * (RING + 1) * 3), N = new Float32Array(P.length), I = []; for (let i = 0; i < SEG; i++) for (let j = 0; j < RING; j++) { const k = i * (RING + 1) + j; I.push(k, k + 1, k + RING + 1, k + 1, k + RING + 2, k + RING + 1); }
    g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("normal", new T.BufferAttribute(N, 3)); g.setIndex(I); const tube = mk(g, skin, body); tube.frustumCulled = false;
    const S = new T.Vector3(), E = new T.Vector3(), Wr = new T.Vector3(), C = new T.Vector3(), p = new T.Vector3(), t = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), n = new T.Vector3();
    const skinIt = () => {
      sh.updateMatrix(); el.updateMatrix(); S.set(d * .25, .45, 0); E.set(0, -UP, 0).applyMatrix4(sh.matrix); Wr.set(0, -LO, 0).applyMatrix4(el.matrix).applyMatrix4(sh.matrix); const Q = sh.position; C.copy(E);
      for (let i = 0; i <= SEG; i++) { const k = i / SEG, q = 1 - k; /* 몸속 → 어깨 → 팔꿈치 → 손목을 지나는 부드러운 곡선 */
        p.set(0, 0, 0).addScaledVector(S, q * q * q).addScaledVector(Q, 3 * q * q * k).addScaledVector(C, 3 * q * k * k).addScaledVector(Wr, k * k * k); t.set(0, 0, 0).addScaledVector(S, -3 * q * q).addScaledVector(Q, 3 * q * q - 6 * q * k).addScaledVector(C, 6 * q * k - 3 * k * k).addScaledVector(Wr, 3 * k * k).normalize();
        a.set(0, 0, 1).addScaledVector(t, -t.z); if (a.lengthSq() < .02) a.set(0, 1, 0).addScaledVector(t, -t.y); a.normalize(); b.crossVectors(t, a); const r = .088 - .034 * k + .012 * Math.max(0, k - .75) * 4;
        for (let j = 0; j <= RING; j++) { const w = j / RING * Math.PI * 2, o = (i * (RING + 1) + j) * 3; n.copy(a).multiplyScalar(Math.cos(w)).addScaledVector(b, Math.sin(w)); N[o] = n.x; N[o + 1] = n.y; N[o + 2] = n.z; P[o] = p.x + n.x * r; P[o + 1] = p.y + n.y * r; P[o + 2] = p.z + n.z * r; } }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; };
    return { sh, el, h, skinIt };
  };
  const R = arm(1), Lf = arm(-1);
  /* 다리와 끈 달린 흰 운동화 */
  const shoe = f => {
    const sole = new T.Shape(); sole.moveTo(0, .15); sole.bezierCurveTo(.085, .15, .1, .06, .088, -.01); sole.bezierCurveTo(.078, -.07, .085, -.115, 0, -.118); sole.bezierCurveTo(-.085, -.115, -.078, -.07, -.088, -.01); sole.bezierCurveTo(-.1, .06, -.085, .15, 0, .15);
    const sg = new T.ExtrudeGeometry(sole, { depth: .022, bevelEnabled: true, bevelThickness: .007, bevelSize: .006, bevelSegments: 4, curveSegments: 24 }); sg.rotateX(-Math.PI / 2); mk(sg, white, f, 0, -.066, -.03);
    const line = mk(sg.clone(), off, f, 0, -.0615, -.03); line.scale.set(1.006, .28, 1.006);
    const u = new T.SphereGeometry(1, 40, 28), p = u.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = (1 - z) / 2 /* 1 = 발끝 */, top = .128 - .062 * T.MathUtils.smoothstep(k, .3, .95); p.setXYZ(i, x * (.08 + .012 * k), y > 0 ? Math.pow(y, .75) * top : y * .02, -.045 + z * .128); } u.computeVertexNormals(); mk(u, white, f, 0, -.04, 0);
    const col = mk(new T.TorusGeometry(.066, .015, 12, 28), white, f, 0, .068, .018); col.rotation.x = Math.PI / 2 + .12; col.scale.set(1, 1.1, 1);
    for (let i = 0; i < 3; i++) { const l = mk(new T.CapsuleGeometry(.0065, .062 - i * .004, 6, 10), off, f, 0, .068 - i * .0175, -.062 - i * .027); l.rotation.z = Math.PI / 2; l.rotation.y = i % 2 ? .12 : -.12; }
    const cap = mk(new T.TorusGeometry(.06, .0035, 8, 28, Math.PI), off, f, 0, -.028, -.085); cap.rotation.set(-Math.PI / 2 + .75, 0, 0); cap.scale.set(1.12, .9, 1);
  };
  const leg = d => { const g = new T.Group(); g.position.set(d * .15, .075, 0); hips.add(g); const lm = mk(new T.CylinderGeometry(.092, .066, .2, 24, 6), skin, g, 0, -.1, 0); const f = new T.Group(); f.position.set(0, -.202, 0); f.rotation.y = -d * .13; g.add(f); shoe(f); return { g, f, lm }; };
  const LR = leg(1), LL = leg(-1);
  const P = { shR: 0, elR: .15, outR: .2, shL: 0, elL: .15, outL: .2, lean: 0, dip: 0, legR: 0, legL: 0, turn: 0, hop: 0, sway: 0 };
  let blink = 2, sq = 0, lastHop = 0;
  return {
    root, P, skin, hand: R.h, handL: Lf.h, body, band, face, spot, norm, mk,
    color(c) { skin.color.set(c); skin.emissive.set(c).multiplyScalar(.13); },
    apply(dt = 0) {
      root.rotation.y = P.turn; root.position.y = P.hop; hips.position.y = base - P.dip; body.rotation.set(-P.lean, 0, P.sway);
      /* 말랑말랑: 뛰어오르면 길어지고 내려오면 납작해져요 */
      if (dt) { const v = (P.hop - lastHop) / dt; lastHop = P.hop; sq += (Math.max(-.06, Math.min(.06, v * .05)) - sq) * Math.min(1, dt * 14); } body.scale.set(1 - sq * .5, 1 + sq, 1 - sq * .5);
      /* 팔꿈치와 어깨는 사람이 움직일 수 있는 범위 안에서만 움직여요 */
      R.sh.rotation.set(Math.max(-1, Math.min(2.9, P.shR)), 0, P.outR); R.el.rotation.x = Math.max(0, Math.min(2.3, P.elR)); Lf.sh.rotation.set(Math.max(-1, Math.min(2.9, P.shL)), 0, -P.outL); Lf.el.rotation.x = Math.max(0, Math.min(2.3, P.elL)); R.skinIt(); Lf.skinIt();
      const k = 1 - P.dip * 2.4; for (const [l, a] of [[LR, P.legR], [LL, P.legL]]) { l.g.rotation.x = a; l.f.rotation.x = -a * .65; l.lm.scale.y = k; l.lm.position.y = -.1 * k; l.f.position.y = -.202 * k; }
      blink -= dt; const b = blink < .12 ? .1 : 1; if (blink < 0) blink = 2 + Math.random() * 3; eyes.forEach(e => { e.scale.y = b; });
    }
  };
}
