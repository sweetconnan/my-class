import * as T from "three";
const V = (x, y, z) => new T.Vector3(x, y, z);
export const std = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .45, metalness: 0, ...o });
export const cv = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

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
