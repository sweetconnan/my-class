/* 승부차기: 다섯 번씩 차고, 비기면 한 번씩 더 차요(서든데스) */
import * as T from "three";
import { std, cv } from "./char.js";
import { grass, mini } from "./stadium.js";
import * as C from "./core.js";
const { X, $, TEAM, NUM, view, tween, pose, speak, press, unpress, flash, alive, wait, REST, still, tone, thump, noise, roar, win } = C;
const GW = 2.7, GH = 1.95, GZ = -7, R = .15, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let W, K, G, ball, ring, net, netB, hit = null, roll = 0;
function goal() {
  const m = std("#ffffff", { roughness: .3 }), t = (a, b, r = .06) => { const d = new T.Vector3().subVectors(b, a), o = W.add(new T.CylinderGeometry(r, r, d.length(), 16), m, 0, 0, 0, 3); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); }, V = (x, y, z) => new T.Vector3(x, y, z);
  t(V(-GW, 0, GZ), V(-GW, GH, GZ)); t(V(GW, 0, GZ), V(GW, GH, GZ)); t(V(-GW - .06, GH, GZ), V(GW + .06, GH, GZ)); for (const d of [-1, 1]) { t(V(d * GW, GH, GZ), V(d * GW, GH, GZ - .7), .03); t(V(d * GW, GH, GZ - .7), V(d * GW, 0, GZ - 1.5), .03); t(V(d * GW, 0, GZ), V(d * GW, 0, GZ - 1.5), .03); } t(V(-GW, 0, GZ - 1.5), V(GW, 0, GZ - 1.5), .03);
  /* 그물: 공이 닿으면 출렁여요 */
  const P = [], I = [], nx = 36, ny = 14, q = (i, j) => { const u = i / nx, v = j / ny; return [-GW + u * GW * 2, v * GH, GZ - 1.5 + .8 * v]; }; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { P.push(...q(i, j)); const k = j * (nx + 1) + i; if (i < nx) I.push(k, k + 1); if (j < ny) I.push(k, k + nx + 1); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); netB = P.slice(); const lm = new T.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: .75 }); net = new T.LineSegments(g, lm); W.s.add(net);
  const Q = []; for (const d of [-1, 1]) { for (let j = 0; j <= 14; j++) { const y = j / 14 * GH, z = GZ - 1.5 + .8 * j / 14; Q.push(d * GW, y, GZ, d * GW, y, z); } for (let i = 0; i <= 10; i++) { const z = GZ - 1.5 * i / 10; Q.push(d * GW, 0, z, d * GW, Math.min(GH, z > GZ - .7 ? GH : (z - GZ + 1.5) / .8 * GH), z); } } for (let i = 0; i <= 36; i++) { const x = -GW + i / 36 * GW * 2; Q.push(x, GH, GZ, x, GH, GZ - .7); } for (let i = 0; i <= 5; i++) Q.push(-GW, GH, GZ - i * .14, GW, GH, GZ - i * .14); const h = new T.BufferGeometry(); h.setAttribute("position", new T.Float32BufferAttribute(Q, 3)); W.s.add(new T.LineSegments(h, lm)); }
const ballTex = () => cv(1024, 512, (g, w, h) => { g.fillStyle = "#fdfdfb"; g.fillRect(0, 0, w, h); const f = (1 + Math.sqrt(5)) / 2, V = []; for (const a of [-1, 1]) for (const b of [-f, f]) V.push([0, a, b], [a, b, 0], [b, 0, a]); const im = g.getImageData(0, 0, w, h), L = Math.hypot(1, f); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const th = y / h * Math.PI, ph = x / w * 2 * Math.PI, p = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]; let a = 0, b = 0; for (const v of V) { const d = (p[0] * v[0] + p[1] * v[1] + p[2] * v[2]) / L; if (d > a) { b = a; a = d; } else if (d > b) b = d; } const k = (y * w + x) * 4; if (a > .935) { im.data[k] = 24; im.data[k + 1] = 32; im.data[k + 2] = 46; } else if (a - b < .012) { im.data[k] = 150; im.data[k + 1] = 160; im.data[k + 2] = 172; } } g.putImageData(im, 0, 0); });
function build(w) {
  W = w; const t = grass("#4a9a48", "#58aa53", 14); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1, 1.3); const f = W.add(new T.PlaneGeometry(46, 40), std("#fff", { map: t, roughness: .95 }), 0, 0, -2); f.rotation.x = -Math.PI / 2; W.add(new T.CylinderGeometry(40, 40, 1, 60), std("#5f9f55", { roughness: 1 }), 0, -.53, -2);
  const l = std("#ffffff", { roughness: .9 }), line = (x, z, a, b) => { const o = W.add(new T.PlaneGeometry(a, b), l, x, .006, z); o.rotation.x = -Math.PI / 2; }; line(0, GZ, 30, .1); for (const d of [-1, 1]) { line(d * 4.6, GZ + 1.6, .09, 3.2); line(d * 9, GZ + 5, .09, 10); } line(0, GZ + 3.2, 9.3, .09); line(0, GZ + 10, 18.1, .09); const sp = W.add(new T.CircleGeometry(.14, 24), l, 0, .007, 0); sp.rotation.x = -Math.PI / 2;
  goal(); W.stand(0, -12.5, 0, 30, 6, { h: 1.1 }); W.stand(-14.5, -3, Math.PI / 2, 17, 4, { h: 1.1, c: "#2f93d6" }); W.stand(14.5, -3, -Math.PI / 2, 17, 4, { h: 1.1, c: "#2f93d6" }); for (const d of [-1, 1]) { W.tower(d * 15.5, -13); W.flag(d * 9, GZ, d < 0 ? "#ffd23f" : "#e5383b", 1.7); }
  ball = W.add(new T.SphereGeometry(R, 40, 28), std("#fff", { map: ballTex(), roughness: .3 }), 0, R, 0, 1);
  ring = new T.Group(); const rm = c => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .95, depthTest: false, toneMapped: false }); [[.3, .37, "#ffffff"], [.22, .3, "#e5383b"], [0, .07, "#e5383b"]].forEach(([a, b, c]) => { const m = new T.Mesh(new T.RingGeometry(a, b, 40), rm(c)); m.renderOrder = 9; ring.add(m); }); ring.position.z = GZ + .15; ring.visible = false; W.s.add(ring);
  K = X.drop(); G = X.drop(); /* 문지기 장갑 */
  for (const h of [G.hand, G.handL]) { const g = new T.Mesh(new T.SphereGeometry(.105, 20, 16), std("#ffffff", { roughness: .7 })); g.position.y = -.05; g.scale.set(.8, 1.15, 1); g.castShadow = true; h.add(g); const c = new T.Mesh(new T.TorusGeometry(.066, .02, 8, 20), std("#43b36b")); c.rotation.x = Math.PI / 2; c.position.y = .04; h.add(c); }
  /* 구경하는 친구 */
  [[-6.4, -2, "#5cc97a"], [-5.6, -1.4, "#ff9f4a"], [6.1, -1.8, "#a98bee"]].forEach(([x, z, c]) => { const m = mini(W.s, c); m.position.set(x, 0, z); m.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2; pals.push(m); }); }
const pals = [];
const home = () => { still(K, -.5, 1.35, -.2); still(G, 0, GZ + .35, Math.PI); ball.position.set(0, R, 0); ball.rotation.set(0, 0, 0); roll = 0; ring.visible = false; };
const behind = cut => view([.75, 1.75, 4.6], [.12, .78, -5], cut, 5, 40);
/* 넘어져도 땅에 묻히지 않게: 몸, 머리끝, 손, 신발 가운데 가장 낮은 곳을 찾아 그만큼 들어 올려요 */
const BODY = [[.05, .2], [.12, .3], [.24, .36], [.36, .385], [.5, .36], [.64, .33], [.76, .29], [.9, .16], [1.03, .02]], gv = new T.Vector3();
function ground(D) { const th = D.root.rotation.z; if (Math.abs(th) < .02) return; D.root.updateMatrixWorld(true); const sn = Math.abs(Math.sin(th)); let lo = 9; for (const [h, r] of BODY) lo = Math.min(lo, D.body.localToWorld(gv.set(0, h, 0)).y - r * sn); for (const h of [D.hand, D.handL]) lo = Math.min(lo, h.localToWorld(gv.set(0, -.05, 0)).y - .115); for (const x of [-.24, .24]) lo = Math.min(lo, D.root.localToWorld(gv.set(x, .03 - D.P.hop * 0, 0)).y - .03); if (lo < .01) { D.root.position.y += .01 - lo; D.root.updateMatrixWorld(true); } }
function tick(dt, t) {
  ground(G); ground(K);
  if (hit) { hit.t += dt; const p = net.geometry.attributes.position, a = Math.exp(-hit.t * 2.6) * Math.cos(hit.t * 9) * .55; for (let i = 0; i < p.count; i++) { const x = netB[i * 3], y = netB[i * 3 + 1], d = (x - hit.x) ** 2 + (y - hit.y) ** 2, e = Math.abs(x) > GW - .01 || y < .01 || y > GH - .01 ? 0 : 1; p.setZ(i, netB[i * 3 + 2] - a * Math.exp(-d * 1.6) * e); } p.needsUpdate = true; if (hit.t > 3) hit = null; }
  ball.rotation.x -= roll * dt; pals.forEach((m, i) => { m.userData.b.position.y = .16 + Math.abs(Math.sin(t * 3 + i)) * .05; }); }
const paint = (p, now) => { const n = Math.max(X.G.n, p.s.length, now + 1); C.board(p, Array.from({ length: n }, (_, i) => C.cell(i < X.G.n ? i + 1 : "더", [p.s[i] === undefined ? null : p.s[i] ? ["○", "o"] : ["✕", "z"]], undefined, i === now)).join(""), q => q.s.filter(Boolean).length, "골"); };
const LV = [{ guess: .34, reach: .95, sp: 1.05, ax: 2.15 }, { guess: .5, reach: 1.25, sp: 1.6, ax: 2.45 }, { guess: .6, reach: 1.45, sp: 2.2, ax: 2.85 }];
/* 기록해 두었다가 느린 화면으로 다시 보여 줘요 */
let rec = null; const snap = D => ({ P: { ...D.P }, x: D.root.position.x, z: D.root.position.z, r: D.root.rotation.z }), put = (D, q) => { Object.assign(D.P, q.P); D.root.position.x = q.x; D.root.position.z = q.z; D.root.rotation.z = q.r; };
async function kick(p, i, id) {
  const g = X.G, lv = LV[g.lv]; home(); K.color(TEAM[p.c][1]); behind(false); paint(p, i); $("lamp").innerHTML = "";
  let kx = 0; const t0 = X.clock, side = Math.random() < .5 ? -1 : 1; /* 문지기는 한쪽으로 조금 치우쳐 서요. 넓은 쪽을 노리면 좋아요 */
  const keep = c => { kx = side * .45 + Math.sin((c - t0) * 1.6) * (.25 + g.lv * .12); G.root.position.x = kx; G.P.hop = Math.abs(Math.sin((c - t0) * 5)) * .05; G.P.shR = G.P.shL = .5; G.P.outR = G.P.outL = .95; G.P.elR = G.P.elL = .5; G.P.dip = .035; };
  let ax = 0, ay = .7; ring.visible = true; speak(g.told.aim ? "문지기가 없는 곳을 노려요." : "빨간 동그라미가 문지기를 피할 때 누르세요."); g.told.aim = 1;
  const ph = Math.random() * 6; X.idle = c => { keep(c); const q = (c - t0) * lv.sp + ph; ax = Math.sin(q) * lv.ax; ay = g.lv === 2 ? .8 : .72 + Math.sin(q * 2.1) * .32; ring.position.x = ax; ring.position.y = ay; ring.scale.setScalar(1 + Math.sin(c * 8) * .06); }; X.probe = () => ({ ax, kx }); await press(g.lv ? "방향 정하기" : "차기", g.lv ? "" : "go"); alive(id);
  if (g.lv === 2) { speak("높이를 정하세요."); const t1 = X.clock; X.idle = c => { keep(c); ay = 1.2 - Math.cos((c - t1) * 2.2) * 1.02; ring.position.y = ay; }; await press("높이 정하기"); alive(id); }
  let q = .7; if (g.lv) { speak("초록 칸에서 누르세요."); q = await C.gauge("차기", 2 + g.lv * .7, id); }
  X.idle = keep; unpress("뻥!"); C.hush(); $("say").textContent = "";
  /* 도움닫기 → 디딤발 → 차기 */
  await tween(780, (_, k) => { const s = Math.sin(k * Math.PI * 5); K.root.position.x = -.5 + .32 * k; K.root.position.z = 1.35 - 1.02 * k; const P = K.P; P.legR = k > .8 ? -.95 * (k - .8) / .2 : s * .6; P.legL = k > .8 ? .15 : -s * .6; P.lean = .16 * k; P.shR = k > .8 ? .7 : -s * .5; P.shL = k > .8 ? -.6 : s * .5; P.outR = .5; P.outL = .55 + .5 * k; P.hop = Math.abs(s) * .035; }, C.lin); alive(id);
  let tx = ax, ty = ay, T1 = q > .86 ? 480 : q > .45 ? 540 : 820; if (q > .86) ty += .75 + Math.random() * .4; if (q < .3) { ty = Math.min(ty, .3); }
  const right = Math.random() < lv.guess, dir = right ? Math.sign(tx - kx) || 1 : -Math.sign(tx - kx) || 1, far = lv.reach * (T1 > 700 ? 1.35 : 1), fx = right ? clamp(tx, kx - far, kx + far) : kx + dir * far * .85, inG = Math.abs(tx) < GW - .08 && ty < GH - .06, post = !inG && Math.abs(Math.abs(tx) - GW) < .14 && ty < GH || !inG && Math.abs(ty - GH) < .13 && Math.abs(tx) < GW;
  const save = inG && Math.abs(tx - fx) < .5 && ty < 1.62; X.last = { tx, ty, fx, save, inG, post };
  rec = []; const start = X.clock; X.follow = () => { rec && rec.push({ t: X.clock - start, k: snap(K), g: snap(G), b: ball.position.clone(), r: ball.rotation.x }); };
  thump(.7); pose(K, { legR: 1.25, legL: -.25, lean: -.12, shR: -.7, shL: 1, hop: .03 }, 130, C.out).then(() => pose(K, { ...REST, legR: .2 }, 420)); roll = 22; view([.6, 1.5, 2.9], [tx * .45, .8, -6.6], false, 3.2, 38); X.idle = null; ring.visible = false;
  const gx = kx, lob = q < .3 ? .05 : .28, dv = Math.abs(fx - gx), rl = -dir * Math.min(1, dv / .7) * 1.15, ft = T1 * .92;
  tween(ft, k => { const e = Math.max(0, (k - .22) / .78); G.root.position.x = gx + (fx - gx) * e; G.root.rotation.z = rl * e; G.P.hop = Math.sin(Math.min(1, e) * Math.PI * .62) * (.25 + ty * .28); G.P.shR = G.P.shL = .5 + 2.2 * e; G.P.outR = G.P.outL = .95 - .75 * e; G.P.elR = G.P.elL = .5 - .4 * e; G.P.dip = 0; }, C.lin).then(() => tween(330, k => { G.P.hop = G.P.hop * (1 - k); G.root.rotation.z = rl * (1 + .22 * k); }));
  const z1 = save ? GZ + .62 : GZ; await tween(T1, k => { ball.position.set(tx * k, R + (ty - R) * k + 4 * lob * k * (1 - k), z1 * k); }, C.lin); alive(id);
  const b = ball.position;
  if (save) { thump(.4); noise(500, 1, .12, .5); const x0 = b.x, y0 = b.y, z0 = b.z, vx = Math.sign(tx - fx || 1) * 1.3; tween(950, (_, k) => { b.set(x0 + vx * k, Math.max(R, y0 + .9 * k - 3.4 * k * k + (k > .72 ? Math.sin((k - .72) / .28 * Math.PI) * .18 : 0)), z0 + 2.4 * k); roll = -8 * (1 - k); }, C.lin); }
  else if (post) { tone(1250, .35, "triangle", .25); tone(1880, .25, "sine", .12); const x0 = b.x, y0 = b.y; tween(1000, (_, k) => { b.set(x0 + Math.sign(tx) * 1.6 * k, Math.max(R, y0 + 1.1 * k - 3.2 * k * k), GZ + 2.8 * k); roll = -9 * (1 - k); }, C.lin); }
  else if (inG) { const bz = GZ - 1.5 + .8 * ty / GH + R; tween(110, k => b.setZ(GZ + (bz - .3 - GZ) * k), C.out).then(() => { hit = { x: tx, y: ty, t: 0 }; noise(2600, .8, .22, .3); roll = 3; const y0 = b.y, z0 = b.z; return tween(620, (_, k) => { b.y = Math.max(R, y0 - (y0 - R) * Math.min(1, k * k * 1.9) + (k > .74 ? Math.sin((k - .74) / .26 * Math.PI) * .1 : 0)); b.z = z0 + .35 * k; }, C.lin); }).then(() => { roll = 0; }); }
  else { const x0 = b.x, y0 = b.y; tween(700, (_, k) => b.set(x0 * (1 + .55 * k), Math.max(R, y0 + 1.4 * k - (y0 > 1.2 ? 1 : 2) * k * k), GZ - 5 * k), C.lin); }
  const ok = inG && !save; p.s[i] = ok ? 1 : 0; if (ok) { flash("골인!", "x"); win(); roar(2.6); W.cheer(3.4); W.burst(0, 2.2, GZ + 1.5, 1.6); } else { flash(save ? "막혔어요!" : post ? "골대!" : "밖으로!", save ? "s" : ""); roar(1.1, .1); }
  await wait(1150); alive(id); X.follow = null; paint(p, i); $("say").textContent = "";
  if (ok && !(g.pl.length > 3 && p.s.filter(Boolean).length > 1)) { /* 골대 뒤에서 본 느린 화면 */
    const L = rec; rec = null; $("replay").hidden = false; view([tx * .55 - Math.sign(tx || 1) * .9, 1.35, GZ - 3.1], [tx * .5, .75, -1.5], true, 5, 52); const E = L[L.length - 1].t; let j = 0; await tween(Math.min(2400, E * 1500), (_, k) => { const t = k * E * .8; while (j < L.length - 2 && L[j + 1].t < t) j++; put(K, L[j].k); put(G, L[j].g); ball.position.copy(L[j].b); ball.rotation.x = L[j].r; }, C.lin); $("replay").hidden = true; alive(id); }
  rec = null; ring.visible = false; still(G, 0, GZ + .35, Math.PI);
  if (ok) { still(K, -.4, .6, Math.PI); view([.35, 1.05, 3.5], [-.55, .72, .5], true, 5, 40); ball.position.set(.35, R, .7); W.burst(-.3, 1.7, .7); X.idle = C.jump(K); const n = p.s.filter(Boolean).length; await speak(["골인! 정말 멋진 슛이에요.", "골인! 문지기를 속였어요.", "골인! 구석으로 쏙 들어갔어요."][i % 3] + ` ${n}골이에요.`); }
  else { still(K, -.4, .6, Math.PI); view([.35, 1.05, 3.5], [-.55, .72, .5], true, 5, 40); ball.position.set(.35, R, .7); C.oops(K); await speak(save ? "문지기가 막았어요. 다음에는 반대쪽을 노려 봐요." : post ? "골대를 맞았어요. 아까워요!" : q > .86 ? "너무 세게 찼어요. 초록 칸에서 눌러 봐요." : "골대 밖으로 나갔어요. 괜찮아요."); }
  alive(id); X.idle = null; $("big").className = "";
}
async function play(id) {
  const g = X.G; let list = g.pl, i = 0; X.chars.forEach(D => { D.root.visible = true; }); 
  for (; ; i++) {
    if (i >= g.n) { const m = Math.max(...g.pl.map(p => p.s.filter(Boolean).length)); list = g.pl.filter(p => p.s.filter(Boolean).length === m && (i === g.n || p.s.length === i)); if (g.pl.length === 1 || list.length === 1 || i >= g.n + 3) break; if (i === g.n) { flash("서든데스!", "s"); await speak(`${list.map(p => C.nick(p.c)).join(", ")} 점수가 같아요. 이길 때까지 한 번씩 더 차요.`); alive(id); } }
    for (const p of list) { home(); K.color(TEAM[p.c][1]); G.color(TEAM[(p.c + 2 + i) % 6][1]); paint(p, i); unpress("준비"); if (g.pl.length > 1 || !i) { still(K, -.4, .6, Math.PI); view([.35, 1.05, 3.5], [-.55, .72, .5], true, 5, 40); X.idle = C.wave(K); C.whistle(); await speak(`${C.call(p.c)} 차례예요.${i === g.n - 1 && i ? " 마지막 슛이에요." : ""}`); alive(id); X.idle = null; home(); behind(true); } await kick(p, i, id); alive(id); }
  }
  const t = p => p.s.filter(Boolean).length, rank = [...g.pl].sort((a, b) => t(b) - t(a)), best = rank.filter(p => t(p) === t(rank[0])), N = Math.max(...g.pl.map(p => p.s.length));
  await C.finish(rank, best, [...Array.from({ length: N }, (_, k) => k < g.n ? k + 1 : "더"), "골"], p => Array.from({ length: N }, (_, k) => `<td class="${p.s[k] === undefined ? "" : p.s[k] ? "o" : "z"}"><span>${p.s[k] === undefined ? "" : p.s[k] ? "○" : "✕"}</span></td>`).join("") + `<td class="t">${t(p)}</td>`, g.pl.length === 1 ? `${g.n}번 가운데 ${t(rank[0])}번 넣었어요` : "모두 끝까지 잘했어요!", `${C.own(rank[0].c) ? C.nick(rank[0].c) + ", " : ""}${t(rank[0])}골이에요!`);
}
function attract(v) { X.chars.forEach(D => { D.root.visible = true; }); home(); W.light(0, -3); $("replay").hidden = true; hit = null;
  if (v === "end") { still(K, 0, .4, Math.PI); view([0, 1.3, 4.6], [0, .9, -1], true, 5, 42); X.idle = C.jump(K); W.burst(0, 2, .4); return; }
  /* 표지: 막 공을 차는 순간 */
  K.color(TEAM[0][1]); G.color(TEAM[1][1]); still(K, 1.25, .2, Math.PI - .35); still(G, .3, GZ + .4, Math.PI); G.P.shR = G.P.shL = 1.2; G.P.outR = G.P.outL = .9; view([-.1, .78, 4], [-.05, .95, -2], true, 5, 40); const t0 = X.clock; X.idle = c => { const s = ((c - t0) % 2.4) / 2.4, P = K.P; P.legR = C.key(s, [[0, -.8], [.12, 1.15], [.3, 1], [.5, 0], [.8, -.2], [1, -.8]]); P.legL = C.key(s, [[0, .1], [.12, -.25], [.5, 0], [1, .1]]); P.lean = C.key(s, [[0, .2], [.12, -.14], [.5, 0], [1, .2]]); P.shL = C.key(s, [[0, -.6], [.12, 1.1], [.5, .1], [1, -.6]]); P.shR = C.key(s, [[0, .8], [.12, -.7], [.5, .1], [1, .8]]); P.outR = .75; P.outL = .9; P.hop = C.key(s, [[0, 0], [.14, .09], [.3, 0], [1, 0]]);
    const b = s < .06 ? 0 : Math.min(1, (s - .06) / .5); if (b < 1) ball.position.set(1.02 - b * 2.1, R + Math.sin(b * Math.PI * .7) * .75 + b * .35, .68 + b * 2.7); else ball.position.set(1.02, R, .68); ball.visible = b < 1 || s > .8; roll = 14; }; }
C.start({ n: 5, px: { cover: .75 }, build, play, attract: v => { ball.visible = true; attract(v); }, tick });
const pl = play; window.SPORT.last = () => X.last;
