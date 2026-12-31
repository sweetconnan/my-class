import RAPIER from "@dimforge/rapier3d-compat";
import * as T from "three";
import { build } from "./scene.js";
import PEN from "./pen.webp";
import { Alley, L, COM } from "./phys.js";
import { done, fresh, totals, marks, sure, sum } from "./rules.js";
const $ = i => document.getElementById(i), esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const wait = ms => new Promise(r => setTimeout(r, ms));
export const TEAM = [["하늘", "#4aa8e8", "#1f78c1"], ["분홍", "#ff8fb8", "#e0457f"], ["초록", "#5cc97a", "#1f9a4c"], ["보라", "#a98bee", "#7046d0"], ["주황", "#ff9f4a", "#e86f0c"], ["하양", "#f3f7fb", "#8aa0b8"]];
const NUM = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열"];
const icon = i => { const c = TEAM[i][1]; return `<svg viewBox="0 0 60 72" aria-hidden="true"><path d="M30 2C38 18 55 28 55 46a25 24 0 0 1-50 0C5 28 22 18 30 2Z" fill="${c}" stroke="#17345a" stroke-width="2.5"/><path d="M12.500 27Q30 35 47.500 27L51.500 34Q30 43 8.500 34Z" fill="#ffcf33" stroke="#17345a" stroke-width="1.500"/><ellipse cx="21" cy="47" rx="3.600" ry="4.600" fill="#0a0d14"/><ellipse cx="39" cy="47" rx="3.600" ry="4.600" fill="#0a0d14"/><path d="M23 54Q30 56 37 54Q36 64 30 64T23 54Z" fill="#5c1420"/></svg>`; };

/* ---------- 소리와 음성 ---------- */
let sound = true, ac, talk = 0, rum;
const AC = () => { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); return ac; };
const tone = (f, d = .14, type = "sine", v = .14, w = 0) => { if (!sound) return; try { const a = AC(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + w; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d); } catch (e) {} };
let nb; const noise = () => { const a = AC(); if (!nb) { nb = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = a.createBufferSource(); s.buffer = nb; s.loop = true; return s; };
const clack = v => { if (!sound) return; try { const a = AC(), s = noise(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime; f.type = "bandpass"; f.frequency.value = 1100 + Math.random() * 1400; f.Q.value = 5; g.gain.setValueAtTime(Math.min(1, v), t); g.gain.exponentialRampToValueAtTime(.001, t + .09 + Math.random() * .08); s.connect(f).connect(g).connect(a.destination); s.start(t, Math.random()); s.stop(t + .25); } catch (e) {} };
const rumble = on => { try { if (rum) { const { s, g } = rum, a = AC(); g.gain.linearRampToValueAtTime(0, a.currentTime + .15); s.stop(a.currentTime + .2); rum = null; } if (on && sound) { const a = AC(), s = noise(), f = a.createBiquadFilter(), g = a.createGain(); f.type = "lowpass"; f.frequency.value = 210; g.gain.setValueAtTime(0, a.currentTime); g.gain.linearRampToValueAtTime(.4, a.currentTime + .12); s.connect(f).connect(g).connect(a.destination); s.start(); rum = { s, g }; } } catch (e) {} };
const win = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .32, "triangle", .2, i * .11));
/* 다 읽은 뒤에 이어지도록 약속(Promise)으로 돌려줘요 */
function speak(t) {
  const me = ++talk; $("say").textContent = t;
  return new Promise(res => {
    let ok = false; const fin = () => { if (!ok) { ok = true; setTimeout(res, 150); } }, guess = (700 + t.length * 95) / (sound ? 1 : simSpeed);
    try { speechSynthesis.cancel(); } catch (e) {}
    if (!sound || !window.speechSynthesis) return void setTimeout(fin, guess);
    try { let on = false; const u = new SpeechSynthesisUtterance(t); u.lang = "ko-KR"; u.rate = .95; u.onstart = () => { on = true; }; u.onend = u.onerror = () => { if (me === talk && !on) setTimeout(fin, guess); else fin(); }; speak.u = u; speechSynthesis.speak(u); setTimeout(() => { if (!on) fin(); }, Math.max(1600, guess)); setTimeout(fin, 3000 + t.length * 260); } catch (e) { setTimeout(fin, guess); }
  });
}
const hush = () => { talk++; try { speechSynthesis.cancel(); } catch (e) {} };

/* ---------- 장면 ---------- */
let S, A, D, run = 0, clock = 0, mode = "idle", holding = true, simSpeed = 1;
const cam = { p: new T.Vector3(0, 2.2, 3.9), t: new T.Vector3(0, .3, -4), P: new T.Vector3(0, 2.2, 3.9), Q: new T.Vector3(0, .3, -4), k: 5, fov: 42 };
const view = (p, t, cut, k = 5) => { cam.P.set(...p); cam.Q.set(...t); cam.k = k; if (cut) { cam.p.copy(cam.P); cam.t.copy(cam.Q); } };
const anims = new Set();
const tween = (ms, f, ease = x => x * x * (3 - 2 * x)) => new Promise(r => { const a = { t: 0, ms, f, ease, r }; anims.add(a); });
const pose = (to, ms) => { const from = { ...D.P }; return tween(ms, k => { for (const n in to) D.P[n] = from[n] + (to[n] - from[n]) * k; }); };
const REST = { shR: 0, elR: .2, outR: .34, shL: 0, elL: .25, outL: .34, lean: 0, dip: 0, legR: 0, legL: 0, hop: 0, sway: 0 };
const HOLD = { shR: .5, elR: 1.4, outR: .1, shL: .5, elL: 1.4, outL: .1, lean: .04, dip: .02, legR: 0, legL: 0, hop: 0, sway: 0 };
const Z0 = 1.05, Z1 = .3, DX = -.47;
let idle = null; const bp = new T.Vector3();
function frame(now) {
  requestAnimationFrame(frame); let dt = Math.min(.05, (now - (frame.l || now)) / 1000); frame.l = now; quality(now); dt *= simSpeed; clock += dt;
  for (const a of [...anims]) { a.t += dt * 1000; const k = Math.min(1, a.t / a.ms); a.f(a.ease(k), k); if (k === 1) { anims.delete(a); a.r(); } }
  if (idle) idle(clock);
  if (mode === "sim") { acc += dt; let n = 0; while (acc > 1 / 120 && n++ < 8 * Math.max(1, simSpeed)) { A.step(); acc -= 1 / 120; clacks(); if (watch) watch(); } if (acc > .1) acc = 0; }
  if (S.pinsLive) A.pins.forEach(p => { const o = S.pins[p.i], t = p.b.translation(), q = p.b.rotation(); o.position.set(t.x, t.y, t.z); o.quaternion.set(q.x, q.y, q.z, q.w); });
  D.apply(dt);
  if (A.ball) { const t = A.ball.translation(), q = A.ball.rotation(); S.ball.position.set(t.x, t.y, t.z); S.ball.quaternion.set(q.x, q.y, q.z, q.w); if (blend > 0) { blend = Math.max(0, blend - dt * 6); S.ball.position.lerp(bp, blend); } S.ball.visible = t.y > -.25 && t.z > L.pit + .1; }
  else if (holding) { D.root.updateMatrixWorld(true); S.ball.visible = true; bp.set(0, -.115, -.035); D.hand.localToWorld(bp); bp.y = Math.max(L.ballR + .004, bp.y); S.ball.position.copy(bp); }
  else S.ball.visible = false;
  if (follow) follow();
  const e = 1 - Math.exp(-cam.k * dt); cam.p.lerp(cam.P, e); cam.t.lerp(cam.Q, e); S.cam.position.copy(cam.p); S.cam.lookAt(cam.t);
  S.confetti(dt); S.cam.updateMatrixWorld(); S.mirror(); S.r.render(S.s, S.cam);
}
let acc = 0, watch = null, follow = null, blend = 0, lastV = new Map(), lastClack = 0;
function clacks() { A.pins.forEach(p => { const v = p.b.linvel(), l = lastV.get(p.i) || [0, 0, 0], d = Math.hypot(v.x - l[0], v.z - l[2]); lastV.set(p.i, [v.x, v.y, v.z]); if (d > .7 && A.t - lastClack > .018) { lastClack = A.t; clack(.16 + d * .13); } }); }
/* 느린 전자칠판에서는 화면 해상도를 조금씩 낮춰서 부드럽게 */
let ratio = Math.min(devicePixelRatio || 1, 2), qn = 0, qt = 0;
function quality(now) { qn++; if (!qt) qt = now; if (now - qt > 2000) { const fps = qn * 1000 / (now - qt); qn = 0; qt = now; if (document.hidden) return; if (fps < 40 && S.refl.value) { S.refl.value = 0; return; } if (fps < 32 && ratio > .55) { ratio = Math.max(.55, ratio * .78); if (ratio < .8) S.r.shadowMap.type = T.PCFShadowMap; size(); } } }
function size() {
  const st = $("stage"), w = st.clientWidth, h = st.clientHeight, port = w / h < 1; st.classList.toggle("portrait", port); st.style.setProperty("--u", (port ? Math.min(w / 62, h / 100) : Math.min(w / 128, h / 72)) + "px");
  const c = $("cv"), b = $("field"), W = b.clientWidth, H = b.clientHeight; if (!W || !H) return; S.r.setPixelRatio(ratio); S.r.setSize(W, H, false); S.mirrorSize(W * ratio, H * ratio); S.cam.aspect = W / H; S.cam.fov = W / H < 1 ? Math.min(66, 42 / Math.pow(W / H, .75)) : 42; S.cam.updateProjectionMatrix();
}

/* ---------- 고르기 ---------- */
/* 별명: 기본은 색 이름. 저장하지 않아서 새로 고침하면 처음으로 돌아가요 */
const NICK = TEAM.map(t => t[0]), nick = i => NICK[i].trim() || TEAM[i][0], own = i => nick(i) !== TEAM[i][0];
const O = { who: [0], n: 3, lv: 0 };
function paintPick() {
  $("who").innerHTML = TEAM.map((t, i) => { const k = O.who.indexOf(i); return `<div class="dr${k >= 0 ? " on" : ""}"><button type="button" data-i="${i}" aria-pressed="${k >= 0}" aria-label="${esc(nick(i))}">${icon(i)}${k >= 0 ? `<i>${k + 1}</i>` : ""}</button><label><img src="${PEN}" alt=""><input data-n="${i}" value="${esc(nick(i))}" maxlength="6" placeholder="${t[0]}" aria-label="${t[0]} 물방울 별명 고치기" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></label></div>`; }).join("");
  $("howmany").textContent = `${O.who.length}명`;
  document.querySelectorAll("#games button").forEach(b => { const o = +b.dataset.n === O.n; b.classList.toggle("on", o); b.setAttribute("aria-pressed", o); });
  document.querySelectorAll("#level button").forEach(b => { const o = +b.dataset.lv === O.lv; b.classList.toggle("on", o); b.setAttribute("aria-pressed", o); });
}
$("who").onclick = e => { const b = e.target.closest("button"); if (!b) return; const i = +b.dataset.i, k = O.who.indexOf(i); tone(k < 0 ? 660 : 440); if (k >= 0) { if (O.who.length === 1) return void speak("한 명은 있어야 해요."); O.who.splice(k, 1); } else O.who.push(i); paintPick(); speak(`${NUM[O.who.length]} 명이 해요.`); };
$("who").addEventListener("input", e => { const i = e.target.dataset.n; if (i !== undefined) NICK[i] = e.target.value; });
$("who").addEventListener("focusin", e => { if (e.target.dataset.n !== undefined) e.target.select(); });
$("who").addEventListener("focusout", e => { const i = e.target.dataset.n; if (i !== undefined) { NICK[i] = nick(+i); e.target.value = NICK[i]; } });
$("who").addEventListener("keydown", e => { if (e.target.dataset.n !== undefined && e.key === "Enter" && !e.isComposing) e.target.blur(); });
$("games").onclick = e => { const b = e.target.closest("button"); if (!b) return; O.n = +b.dataset.n; tone(560); paintPick(); speak(b.dataset.say); };
$("level").onclick = e => { const b = e.target.closest("button"); if (!b) return; O.lv = +b.dataset.lv; tone(560); paintPick(); speak(b.dataset.say); };

/* ---------- 경기 ---------- */
let G = null, resolve = null, armed = 0;
const LV = [ /* 쉬움, 보통, 어려움 */ { aim: .33, sp: 1.15, noise: .012 }, { aim: .5, sp: 1.6, noise: .02 }, { aim: .6, sp: 2.3, noise: .03 }];
class Stop extends Error {}
const alive = id => { if (id !== run) throw new Stop(); };
function press(label, cls = "") { const b = $("act"); b.textContent = label; b.className = cls; b.disabled = false; armed = performance.now() + 250; return new Promise(r => { resolve = r; }); }
const unpress = t => { const b = $("act"); b.disabled = true; b.textContent = t; b.className = "off"; };
function fire() { if (!resolve || performance.now() < armed || !$("rules").hidden) return; const r = resolve; resolve = null; tone(720, .1, "triangle"); r(); }
$("act").onclick = fire; $("field").addEventListener("pointerdown", e => { if (e.target.id === "cv") fire(); });
addEventListener("keydown", e => { if (e.key !== " " && e.key !== "Enter") return; if (!$("rules").hidden || $("stage").dataset.v !== "play") return; if (e.target.closest && e.target.closest("header")) return; e.preventDefault(); if (!e.repeat) fire(); });

function paintBoard(now = -1, glow = []) {
  const p = G.pl[G.turn], tt = totals(p.f, G.n);
  $("card").style.setProperty("--c", TEAM[p.c][1]);
  $("card").innerHTML = `<div class="me">${icon(p.c)}<span>${esc(nick(p.c))}</span></div>` + Array.from({ length: G.n }, (_, i) => { const m = marks(p.f[i] || []), last = i === G.n - 1, box = last ? 3 : 2; let q = [...m]; if (!last && m[0] === "X") q = ["", "X"]; return `<div class="fr${i === now ? " now" : ""}${glow.includes(i) ? " glow" : ""}${last ? " last" : ""}"><small>${i + 1}</small><div>${Array.from({ length: box }, (_, k) => `<b class="${q[k] === "X" ? "x" : q[k] === "/" ? "s" : ""}">${q[k] || ""}</b>`).join("")}</div><strong>${tt[i] ?? ""}</strong></div>`; }).join("") + `<div class="tot"><small>점수</small><strong>${sure(p.f, G.n)}</strong></div>`;
  $("others").innerHTML = G.pl.length > 1 ? G.pl.map((q, i) => `<div class="${i === G.turn ? "now" : ""}">${icon(q.c)}<span>${esc(nick(q.c))}</span><b>${sure(q.f, G.n)}</b></div>`).join("") : "";
}
function lamps() { const up = new Set(A.pins.filter(p => !A.fell(p)).map(p => p.i)); $("lamp").innerHTML = [[6, 7, 8, 9], [3, 4, 5], [1, 2], [0]].map(r => `<div>${r.map(i => `<i class="${up.has(i) ? "" : "x"}"></i>`).join("")}</div>`).join(""); }
const flash = (t, c = "") => { const b = $("big"); b.textContent = t; b.className = ""; void b.offsetWidth; b.className = "on " + c; };
const place = x => { D.root.position.x = x + DX; };
const behind = (cut, x = 0) => view([x * .5 + .1, 2.1, 4.15], [x * .5 + .12, .02, -2.7], cut, 6);

/* 핀 정리: 진짜 볼링장 기계와 같은 순서 */
const HIDE = .8;
const machine = () => { const near = cam.p.z < -3.5; view([0, .98, -5.05], [0, .24, -8.25], !near, 4); };
const clunk = () => { tone(150, .09, "square", .05); clack(.25); };
async function sweep(all, id) {
  machine(); const up = all ? [] : A.pins.filter(p => !A.fell(p)), T0 = L.head - .4;
  /* 1. 막대가 내려와요. 앞으로 굴러 나온 핀이 있으면 그 앞에 내려요 */
  let z0 = -7.7; A.pins.forEach(p => { const t = p.b.translation(); if (!up.includes(p) && t.y > -.2) z0 = Math.max(z0, Math.min(-6.8, t.z + .24)); });
  S.bar.position.z = z0; await tween(380, k => { S.bar.position.y = 1 - k; }); alive(id); clunk();
  /* 2. 집게판이 서 있는 핀을 잡아 올려요. 밀린 핀은 밀린 자리 그대로 기억해요 */
  let set = [];
  if (up.length) {
    S.cups.forEach(c => { c.visible = false; }); set = up.map(p => { const t = p.b.translation(); S.cups[p.i].visible = true; S.cups[p.i].position.set(t.x, .39, t.z - T0); return [p.i, t.x, t.z]; });
    await tween(480, k => { S.table.position.y = HIDE * (1 - k); }); alive(id); clunk(); const q0 = up.map(p => S.pins[p.i].quaternion.clone()), I = new T.Quaternion(); up.forEach(p => A.take(p));
    await tween(480, k => { S.table.position.y = HIDE * k; up.forEach((p, i) => { const o = S.pins[p.i]; o.position.y = COM + HIDE * k; o.quaternion.copy(q0[i]).slerp(I, Math.min(1, k * 3)); }); }); alive(id);
  }
  /* 3. 막대가 뒤로 쓸어요. 핀은 물리 계산으로 부딪히고 굴러요 */
  A.barOn(z0); lastV.clear(); acc = 0; const s0 = A.t, D0 = .95, z1 = L.end - .1;
  await new Promise(r => { watch = () => { const k = Math.min(1, (A.t - s0) / D0), z = z0 + (z1 - z0) * (k * k * (3 - 2 * k)); A.barTo(z); S.bar.position.z = z; if (A.t - s0 > D0 + .2) { watch = null; r(); } }; mode = "sim"; }); mode = "idle"; alive(id);
  A.pins.forEach(p => { S.pins[p.i].visible = false; }); A.barOff(); S.pinsLive = false; A.clear();
  /* 4. 막대가 앞으로 돌아오는 동안 집게판이 핀을 내려놓아요 */
  if (all) A.rack(); else set.forEach(a => A.addPin(...a));
  S.cups.forEach((c, i) => { const p = A.pins.find(q => q.i === i); c.visible = !!p; if (p) c.position.set(p.x, .39, p.z - T0); });
  A.pins.forEach(p => { const o = S.pins[p.i]; o.visible = true; o.quaternion.identity(); o.position.set(p.x, COM + HIDE, p.z); });
  const back = tween(520, k => { S.bar.position.z = z1 + (-7.7 - z1) * k; }); await tween(720, (e, k) => { const y = HIDE * (1 - T.MathUtils.smoothstep(k, .28, 1)); S.table.position.y = y; A.pins.forEach(p => { S.pins[p.i].position.y = COM + y; }); }); await back; alive(id); clunk(); S.pinsLive = true; lamps();
  await tween(420, k => { S.table.position.y = HIDE * k; }); alive(id); await tween(260, k => { S.bar.position.y = k; }); alive(id);
}
const parkMachine = () => { S.bar.position.set(0, 1, -7.7); S.table.position.y = HIDE; A.barOff(); };
/* 걸어가서 공 굴리기: 팔은 뒤로 50도까지만 가고, 팔꿈치는 앞으로만 굽어요 */
async function deliver(x, tx, v, id) {
  S.aim.visible = false; idle = null; unpress("데굴데굴");
  const z0 = D.root.position.z, T0 = 1150;
  await tween(T0, (_, k) => {
    D.root.position.z = z0 + (Z1 - z0) * k; const st = Math.sin(k * Math.PI * 4), P = D.P; P.legR = st * .55 * (1 - k * .3); P.legL = -st * .55 * (1 - k * .3); P.hop = Math.abs(Math.cos(k * Math.PI * 4)) * .015;
    const key = (a) => { for (let i = 1; i < a.length; i++) if (k <= a[i][0]) { const q = (k - a[i - 1][0]) / (a[i][0] - a[i - 1][0]), e = q * q * (3 - 2 * q); return a[i - 1][1] + (a[i][1] - a[i - 1][1]) * e; } return a[a.length - 1][1]; };
    P.shR = key([[0, .5], [.3, .15], [.7, -.88], [1, .3]]); P.elR = key([[0, 1.45], [.32, .1], [1, .06]]); P.outR = key([[0, .1], [.3, .3], [1, .24]]);
    P.shL = key([[0, .55], [.4, .5], [1, .2]]); P.elL = key([[0, 1.5], [.4, .5], [1, .3]]); P.outL = key([[0, .1], [.4, .6], [1, 1.1]]); P.lean = key([[0, .04], [.6, .22], [1, .4]]); P.dip = key([[0, .02], [.7, .04], [1, .055]]);
  }, k => k); alive(id);
  /* 마지막 걸음: 왼발이 앞 */
  pose({ legL: .5, legR: -.55, hop: 0 }, 120); holding = false; blend = 1; lastV.clear(); lastClack = 0; acc = 0; A.roll(x, tx, v); mode = "sim"; rumble(true); tone(90, .16, "sine", .3);
  pose({ shR: 1.9, elR: .35, lean: .28 }, 340).then(() => pose({ ...REST, shR: .25 }, 700));
  let shot = false, still = 0; const ball = () => A.ball && A.ball.translation();
  follow = () => { const b = ball(); if (!b) return; if (b.z < -1 && !shot) { const z = Math.max(-5.05, b.z + 2.7); view([b.x * .4, 1.25 - .27 * Math.min(1, Math.max(0, (-b.z - 3) / 4)), z], [0, .2, Math.max(-8.4, b.z - 2)], false, 5); } };
  await new Promise(r => { watch = () => { const b = ball(); if (!b) return; if (b.z < L.head + .3 && rum) rumble(false); if (b.z < L.end || A.t > 8) { still = A.speed() < .05 ? still + 1 : 0; if (still > 30 || A.t > 9.5) { watch = null; r(); } } }; });
  rumble(false); follow = null; mode = "idle"; A.gone(); alive(id);
}
async function roll(p, i, id) {
  const lv = LV[O.lv], f = p.f[i], standing = A.pins.length; holding = true; D.root.position.z = Z0; place(0); Object.assign(D.P, HOLD, { turn: 0 }); behind(true);
  lamps(); paintBoard(i); let x = 0, tx = 0, v = 7;
  if (O.lv === 2) { speak("서는 자리에서 누르세요."); S.aim.visible = false; const t0 = clock; idle = c => { x = Math.sin((c - t0) * 1.7) * .34; place(x); D.P.sway = Math.cos((c - t0) * 1.7) * .05; }; await press("자리 정하기"); alive(id); idle = null; D.P.sway = 0; }
  speak(G.first ? "화살표가 가운데 핀 쪽으로 올 때 누르세요." : f.length ? `핀이 ${standing}개 남았어요. 다시 굴려 보세요.` : "화살표를 보고 누르세요."); G.first = false; S.aim.visible = true;
  const t1 = clock - Math.random() * 3; idle = c => { tx = Math.sin((c - t1) * lv.sp) * lv.aim; S.setAim(x, tx); D.P.hop = Math.abs(Math.sin(c * 3)) * .008; }; await press(O.lv ? "방향 정하기" : "굴리기", O.lv ? "" : "go"); alive(id); idle = null;
  if (O.lv) { speak("초록 칸에서 누르세요."); $("pow").classList.add("on"); let q = 0; const t2 = clock; idle = c => { q = .5 - .5 * Math.cos((c - t2) * lv.sp * 1.5); $("ptr").style.bottom = q * 100 + "%"; }; await press("굴리기", "go"); alive(id); idle = null; await wait(250); $("pow").classList.remove("on"); alive(id);
    v = 3.6 + q * 4.6; if (q > .86) { tx += (Math.random() - .5) * .3; } }
  hush(); $("say").textContent = ""; await deliver(x, tx + (Math.random() - .5) * 2 * lv.noise, v, id);
  const n = A.count(), before = totals(p.f, G.n); f.push(n); const after = totals(p.f, G.n), glow = after.map((t, k) => t !== null && before[k] === null ? k : -1).filter(k => k >= 0);
  lamps(); paintBoard(i, glow); await say(n, standing, p, i, id, glow, before);
}
async function say(n, standing, p, i, id, glow) {
  const f = p.f[i], last = i === G.n - 1, m = marks(f), k = m[m.length - 1];
  const cheer = async t => { unpress("최고예요!"); view([D.root.position.x + .75, 1.1, -2.75], [D.root.position.x - .42, .78, .3], true); D.P.turn = 0; Object.assign(D.P, REST); let go = true; const t0 = clock; idle = c => { const s = c - t0; D.P.hop = Math.abs(Math.sin(s * 5.2)) * .17; D.P.dip = Math.max(0, .05 - D.P.hop * .5); D.P.shR = D.P.shL = 2.55 + Math.sin(s * 10.4) * .15; D.P.outR = D.P.outL = .38; D.P.elR = D.P.elL = .3; }; S.burst(D.root.position.x, 1.7, -.1); await speak(t); if (go) idle = null; };
  if (k === "X") { flash("스트라이크!", "x"); win(); await wait(900); alive(id); await cheer("스트라이크! 한 번에 모두 쓰러뜨렸어요." + (G.told.x || last ? "" : " 다음 두 번의 점수를 더 받아요.")); G.told.x = 1; }
  else if (k === "/") { flash("스페어!", "s"); win(); await wait(900); alive(id); await cheer("스페어! 두 번 만에 모두 쓰러뜨렸어요." + (G.told.s || last ? "" : " 다음 한 번의 점수를 더 받아요.")); G.told.s = 1; }
  else if (!n) { flash("0개"); tone(260, .3, "sine", .1); await speak(done(f, last) ? "이번에는 비켜 갔어요. 괜찮아요." : "공이 비켜 갔어요. 한 번 더 굴려요."); }
  else { flash(`${n}개`); tone(600, .2, "triangle"); await speak(`${NUM[n]} 개를 쓰러뜨렸어요.`); }
  alive(id); $("big").className = "";
}
async function game() {
  const id = ++run; G = { n: O.n, turn: 0, first: true, told: {}, pl: O.who.map(c => ({ c, f: [] })) }; window.BOWL.G = G; A.bumper(O.lv === 0); S.rails.visible = O.lv === 0; go("play"); size();
  try {
    parkMachine(); A.rack(); S.pins.forEach(o => { o.visible = true; }); S.pinsLive = true;
    for (let i = 0; i < G.n; i++) for (let t = 0; t < G.pl.length; t++) {
      G.turn = t; const p = G.pl[t], last = i === G.n - 1; p.f[i] = []; D.color(TEAM[p.c][1]); S.ballM.color.set(TEAM[p.c][2]); paintBoard(i); lamps(); unpress("준비");
      if (G.pl.length > 1 || i === 0 || last) { /* 이번에 굴릴 물방울이 앞을 보고 손을 흔들어요 */
        holding = false; D.root.position.z = Z0; place(0); Object.assign(D.P, REST); D.P.turn = 0; view([DX + .7, 1.15, -1.75], [DX - .3, .72, Z0], true); const t0 = clock; idle = c => { D.P.shR = 2.5; D.P.elR = .25; D.P.outR = .55 + Math.sin((c - t0) * 9) * .28; D.P.hop = Math.abs(Math.sin((c - t0) * 4)) * .03; };
        await speak((G.pl.length > 1 ? `${nick(p.c)}${own(p.c) ? "" : " 물방울"} 차례예요.` : i ? "" : own(p.c) ? `${nick(p.c)} 차례예요.` : "볼링을 시작해요.") + (last ? " 마지막 판이에요." : G.pl.length > 1 ? "" : "")); alive(id); idle = null;
      }
      while (!done(p.f[i], last)) { await roll(p, i, id); alive(id); idle = null; const fin = done(p.f[i], last); if (!fin) { unpress("핀 정리"); Object.assign(D.P, REST); await sweep(fresh(p.f[i]), id); alive(id); } }
      unpress("핀 정리"); Object.assign(D.P, REST); const T2 = totals(p.f, G.n)[i];
      const talkDone = speak(T2 === null ? "이번 판 점수는 다음에 굴린 뒤에 정해져요." : `지금까지 ${T2}점이에요.`); await sweep(true, id); await talkDone; alive(id);
    }
    result(id);
  } catch (e) { if (!(e instanceof Stop)) { console.error(e); throw e; } }
}
const names = l => l.map(b => nick(b.c)).join(", ") + (own(l[l.length - 1].c) ? "" : " 물방울");
async function result(id) {
  const R = G.pl.map(p => ({ ...p, t: totals(p.f, G.n)[G.n - 1], x: p.f.flatMap(marks).filter(m => m === "X").length, s: p.f.flatMap(marks).filter(m => m === "/").length })), rank = [...R].sort((a, b) => b.t - a.t), top = rank[0].t, best = rank.filter(r => r.t === top);
  $("tb").innerHTML = `<table><thead><tr><th></th>${Array.from({ length: G.n }, (_, i) => `<th>${i + 1}</th>`).join("")}<th>점수</th></tr></thead><tbody>${rank.map(p => { const t = totals(p.f, G.n); return `<tr class="${p.t === top ? "top" : ""}"><th>${icon(p.c)}<small>${esc(nick(p.c))}</small></th>${p.f.map((f, i) => `<td><b>${marks(f).join(" ")}</b><span>${t[i]}</span></td>`).join("")}<td class="t">${p.t}</td></tr>`; }).join("")}</tbody></table>`;
  $("rt").textContent = R.length === 1 ? `${own(R[0].c) ? nick(R[0].c) + ", " : ""}${top}점이에요!` : `${names(best)} ${best.length > 1 ? "공동 1등!" : "1등!"}`; $("rs").textContent = R.length === 1 ? `스트라이크 ${R[0].x}번, 스페어 ${R[0].s}번` : `모두 끝까지 잘했어요!`;
  D.color(TEAM[best[0].c][1]); holding = false; place(0); D.root.position.z = Z0; Object.assign(D.P, REST); $("ri").innerHTML = best.map(b => icon(b.c)).join(""); go("end"); win(); S.burst(0, 1.7, 0);
  await speak(R.length === 1 ? `경기가 끝났어요. ${top}점이에요. 끝까지 잘했어요!` : `경기가 끝났어요. 일등은 ${top}점, ${names(best)}! 모두 잘했어요!`);
}
/* ---------- 화면 바꾸기 ---------- */
function go(v) { $("stage").dataset.v = v; if (v !== "play") { idle = null; follow = null; watch = null; resolve = null; S.aim.visible = false; $("pow").classList.remove("on"); $("big").className = ""; } if (v === "pick") { attract(); } if (v !== "cover") $("cover").classList.add("off"); size(); }
function attract() { mode = "idle"; rumble(false); A.gone(); anims.clear(); A.rack(); S.pins.forEach(o => { o.visible = true; }); S.pinsLive = true; parkMachine(); holding = false; D.color(TEAM[0][1]); S.rails.visible = false; D.root.position.z = Z0; place(0); Object.assign(D.P, REST, { turn: 0 }); view([.6, 1.1, -1.6], [.1, .55, .9], true); }
const pick = say => { run++; hush(); go("pick"); paintPick(); if (say) speak("함께할 물방울을 모두 누르세요. 다 고르면 경기 시작을 누르세요."); };
$("startBtn").onclick = () => { try { AC(); } catch (e) {} win(); pick(true); };
$("start").onclick = () => { hush(); game(); }; $("again").onclick = () => { hush(); game(); }; $("other").onclick = $("restart").onclick = () => pick(true);
$("home").onclick = () => { hush(); top.location.href = new URL($("rp-view").dataset.home, location.href).href; };
$("snd").onclick = e => { sound = !sound; e.target.textContent = sound ? "소리 켜짐" : "소리 꺼짐"; e.target.setAttribute("aria-pressed", sound); if (!sound) { hush(); rumble(false); } };
const rules = on => { $("rules").hidden = !on; hush(); if (on) $("rclose").focus({ preventScroll: true }); };
$("how").onclick = $("how2").onclick = () => rules(true); $("rclose").onclick = () => rules(false);
$("rules").onclick = e => { if (e.target.id === "rules") return rules(false); const c = e.target.closest("[data-say]"); if (c) { document.querySelectorAll("#rules .on").forEach(x => x.classList.remove("on")); c.classList.add("on"); tone(560); const keep = $("say").textContent; speak(c.dataset.say); $("say").textContent = keep; } };

window.BOWL = { ready: false, get A() { return A; }, get S() { return S; }, get D() { return D; }, cam, view, set speed(v) { simSpeed = v; }, set mute(v) { sound = !v; }, O, G: null };
(async () => {
  paintPick();
  try { S = build($("cv")); } catch (e) { $("nogl").hidden = false; return; }
  await RAPIER.init(); D = S.drop; A = new Alley(RAPIER); attract(); if (document.documentElement.classList.contains("rp-play")) { const w = innerWidth < innerHeight ? .85 : 0; S.aim.visible = false; holding = true; D.root.position.set(1.05, 0, 1.1); Object.assign(D.P, HOLD, { turn: Math.PI - .35 }); view([-.05 + w, 1.12, 4.7], [-.05 + w, .92, -3], true); idle = c => { D.P.hop = Math.abs(Math.sin(c * 2.6)) * .05; D.P.sway = Math.sin(c * 2.6) * .03; }; } size(); addEventListener("resize", size); new ResizeObserver(size).observe($("field")); requestAnimationFrame(frame); window.BOWL.ready = true; $("startBtn").disabled = false; $("startBtn").textContent = "▶ 시작하기";
})();
