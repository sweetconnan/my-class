import * as T from "three";
import { build } from "./room.js";
import { GUESTS, INFO, LEAK } from "./guests.js";
import e_name from "./e/name.webp";
import e_bday from "./e/bday.webp";
import e_tel from "./e/tel.webp";
import e_addr from "./e/addr.webp";
import e_pw from "./e/pw.webp";
import e_photo from "./e/photo.webp";
import e_gift from "./e/gift.webp";
import e_film from "./e/film.webp";
import e_bell from "./e/bell.webp";
import e_loc from "./e/loc.webp";
import e_code from "./e/code.webp";
import e_money from "./e/money.webp";
import e_stop from "./e/stop.webp";
import e_door from "./e/door.webp";
import e_ad from "./e/ad.webp";
import e_call from "./e/call.webp";
import e_lock from "./e/lock.webp";
import e_star from "./e/star.webp";
import e_book from "./e/book.webp";
import e_pc from "./e/pc.webp";
import e_siren from "./e/siren.webp";
import e_car from "./e/car.webp";
import e_tv from "./e/tv.webp";
import e_game from "./e/game.webp";
import e_write from "./e/write.webp";
import e_gem from "./e/gem.webp";
import e_pen from "./e/pen.webp";
import e_shield from "./e/shield.webp";
const E = { pen: e_pen, siren: e_siren, car: e_car, tv: e_tv, game: e_game, write: e_write, gem: e_gem, name: e_name, bday: e_bday, tel: e_tel, addr: e_addr, pw: e_pw, photo: e_photo, gift: e_gift, film: e_film, bell: e_bell, loc: e_loc, code: e_code, money: e_money, stop: e_stop, door: e_door, ad: e_ad, call: e_call, lock: e_lock, star: e_star, book: e_book, pc: e_pc, shield: e_shield }; E.home = E.pw;
const $ = i => document.getElementById(i), wait = ms => new Promise(r => setTimeout(r, ms / (sound ? 1 : simSpeed)));
let simSpeed = 1;
const TEAM = [["하늘", "#4aa8e8", "#1f78c1"], ["분홍", "#ff8fb8", "#e0457f"], ["초록", "#5cc97a", "#1f9a4c"], ["보라", "#a98bee", "#7046d0"], ["주황", "#ff9f4a", "#e86f0c"], ["하양", "#f3f7fb", "#8aa0b8"]];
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
function speak(t, pitch = 1, keep) {
  const me = ++talk; if (!keep) $("say").textContent = t;
  return new Promise(res => {
    let ok = false; const fin = () => { if (!ok) { ok = true; setTimeout(res, 150); } }, guess = (700 + t.length * 95) / (sound ? 1 : simSpeed);
    try { speechSynthesis.cancel(); } catch (e) {}
    if (!sound || !window.speechSynthesis) return void setTimeout(fin, guess);
    try { let on = false; const u = new SpeechSynthesisUtterance(t); u.lang = "ko-KR"; u.rate = .92; u.pitch = pitch; u.onstart = () => { on = true; }; u.onend = u.onerror = () => { if (me === talk && !on) setTimeout(fin, guess); else fin(); }; speak.u = u; speechSynthesis.speak(u); setTimeout(() => { if (!on) fin(); }, Math.max(1600, guess)); setTimeout(fin, 3000 + t.length * 260); } catch (e) { setTimeout(fin, guess); }
  });
}
const hush = () => { talk++; try { speechSynthesis.cancel(); } catch (e) {} };


const img = (k, c = "") => `<img class="${c}" src="${E[k]}" alt="">`;
/* ---------- 움직임 ---------- */
let S, clock = 0, run = 0; const anims = new Set(), loops = new Map();
const ease = x => x * x * (3 - 2 * x), tween = (ms, f, e = ease) => new Promise(r => anims.add({ t: 0, ms, f, e, r }));
const REST = { shR: 0, elR: .25, outR: .34, shL: 0, elL: .25, outL: .34, lean: 0, dip: 0, legR: 0, legL: 0, hop: 0, sway: 0 };
const pose = (d, to, ms) => { const a = { ...d.P }; return tween(ms, k => { for (const n in to) d.P[n] = a[n] + (to[n] - a[n]) * k; }); };
let ratio = Math.min(devicePixelRatio || 1, 2), qn = 0, qt = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - (frame.l || now)) / 1000) * simSpeed; frame.l = now; clock += dt;
  qn++; if (!qt) qt = now; if (now - qt > 2000) { const f = qn * 1000 / (now - qt); qn = 0; qt = now; if (!document.hidden && f < 32 && ratio > .55) { ratio = Math.max(.55, ratio * .78); size(); } }
  for (const a of [...anims]) { a.t += dt * 1000; const k = Math.min(1, a.t / a.ms); a.f(a.e(k), k); if (k === 1) { anims.delete(a); a.r(); } }
  loops.forEach(f => f(clock)); S.me.apply(dt); S.gu.apply(dt); S.carry(); S.confetti(dt);
  if (S.portal.visible) { const p = S.gu.root.position; S.portal.position.set(p.x + .05, 0, p.z - .42); S.portal.rotation.y = -.12; }
  if (S.lookAt) S.cam.lookAt(S.lookAt); S.r.render(S.s, S.cam);
}
function size() {
  const st = $("stage"), w = st.clientWidth, h = st.clientHeight, port = w / h < 1; st.classList.toggle("portrait", port); st.style.setProperty("--u", (port ? Math.min(w / 62, h / 100) : Math.min(w / 128, h / 72)) + "px"); const b = $("field"), W = b.clientWidth, H = b.clientHeight; if (!W || !H) return;
  S.r.setPixelRatio(ratio); S.r.setSize(W, H, false); const a = W / H; S.cam.aspect = a; const need = 5.5; /* 가로로 꼭 보여야 하는 너비 */ S.cam.fov = 34; const dist = Math.max(5, need / a / (2 * Math.tan(17 * Math.PI / 180))); S.cam.position.set(0, 1.25 + (dist - 5) * .12, dist + .2); S.lookAt = S.V(0, port ? .62 : .74, 0); S.cam.updateProjectionMatrix();
}
/* ---------- 고르기 ---------- */
/* 별명: 기본은 색 이름. 저장하지 않아서 새로 고침하면 처음으로 돌아가요 */
const NICK = TEAM.map(t => t[0]), nick = i => NICK[i].trim() || TEAM[i][0], esc = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), turnCall = i => nick(i) === TEAM[i][0] ? `${TEAM[i][0]} 물방울이 지켜요.` : `${nick(i)} 차례예요.`;
const O = { who: [0], lv: 0, sw: 0 };
const segs = () => ["level", "how"].forEach((n, i) => document.querySelectorAll(`#${n} button`).forEach(b => { const on = +b.dataset.v === (i ? O.sw : O.lv); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }));
function paintPick() { $("who").innerHTML = TEAM.map((t, i) => { const k = O.who.indexOf(i); return `<div class="dr${k >= 0 ? " on" : ""}"><button type="button" data-i="${i}" aria-pressed="${k >= 0}" aria-label="${esc(nick(i))}">${icon(i)}${k >= 0 ? `<i>${k + 1}</i>` : ""}</button><label>${img("pen")}<input data-n="${i}" value="${esc(nick(i))}" maxlength="6" placeholder="${t[0]}" aria-label="${t[0]} 물방울 별명 고치기" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></label></div>`; }).join(""); $("howmany").textContent = `${O.who.length}명`; segs(); }
$("who").onclick = e => { const b = e.target.closest("button"); if (!b) return; const i = +b.dataset.i, k = O.who.indexOf(i); tone(k < 0 ? 660 : 440); if (k >= 0) { if (O.who.length === 1) return void speak("한 명은 있어야 해요."); O.who.splice(k, 1); } else O.who.push(i); paintPick(); speak(`${NUM[O.who.length]} 명이 해요.`); };
$("who").addEventListener("input", e => { const i = e.target.dataset.n; if (i !== undefined) NICK[i] = e.target.value; });
$("who").addEventListener("focusin", e => { if (e.target.dataset.n !== undefined) e.target.select(); });
$("who").addEventListener("focusout", e => { const i = e.target.dataset.n; if (i !== undefined) { NICK[i] = nick(+i); e.target.value = NICK[i]; } });
$("who").addEventListener("keydown", e => { if (e.target.dataset.n !== undefined && e.key === "Enter" && !e.isComposing) e.target.blur(); });
$("level").onclick = $("how").onclick = e => { const b = e.target.closest("button"); if (!b) return; O[e.currentTarget.id === "level" ? "lv" : "sw"] = +b.dataset.v; tone(560); segs(); speak(b.dataset.say); };

/* ---------- 고르는 단추 ---------- */
class Stop extends Error {} const alive = id => { if (id !== run) throw new Stop(); };
let pickR = null, scanT = 0, scanI = 0;
/* 단추를 보여 주고 고를 때까지 기다려요. 한 단추 방식이면 노란 테두리가 옮겨 다녀요 */
function choose(list) {
  $("acts").innerHTML = list.map(o => `<button type="button" class="act ${o.c || ""}" data-k="${o.k}">${o.e ? img(o.e) : ""}<span>${o.t}</span></button>`).join(""); const bs = [...$("acts").children], t0 = performance.now() + 300; clearInterval(scanT);
  if (O.sw) { scanI = 0; const mark = () => bs.forEach((b, i) => b.classList.toggle("scan", i === scanI)); mark(); if (bs.length > 1) scanT = setInterval(() => { scanI = (scanI + 1) % bs.length; mark(); tone(420, .05, "sine", .06); }, 2200); }
  return new Promise(r => { pickR = k => { if (performance.now() < t0 || !$("acts").children.length) return; clearInterval(scanT); pickR = null; tone(700, .1, "triangle"); $("acts").innerHTML = ""; r(k ?? (O.sw ? list[scanI].k : list[0].k)); }; if (O.sw === 0) pickR.need = list.length > 1; });
}
$("acts").onclick = e => { const b = e.target.closest("button"); if (b && pickR) pickR(O.sw ? undefined : b.dataset.k); };
$("cv").addEventListener("pointerdown", () => { if (O.sw && pickR) pickR(); });
addEventListener("keydown", e => { if ((e.key !== " " && e.key !== "Enter") || !O.sw || !pickR) return; e.preventDefault(); if (!e.repeat) pickR(); });
const noActs = () => { clearInterval(scanT); pickR = null; $("acts").innerHTML = ""; };

/* ---------- 장면 동작 ---------- */
const GX = 1.2, GZ = .45, ME = Math.PI + .5, GU = Math.PI - .5; let guest = null, HR = {}, load = false; /* 물건을 든 손님은 오른팔을 굽혀 받쳐 들어요 */
const ARM = { shR: .12, elR: 1.3, outR: .42 };
const lamp = (c, g) => { S.lamp.material.color.set(c); S.lg.material.color.set(c); S.warn.intensity = g ? 9 : 0; };
async function enter(g) {
  guest = S.show(g.id); load = S.holds(g.id); HR = load ? { ...REST, ...ARM } : REST; const d = S.gu, per = guest === d.root; Object.assign(d.P, HR, { turn: per ? Math.PI / 2 + .25 : 0 }); guest.rotation.y = per ? 0 : -.22; guest.position.set(3.6, 0, GZ);
  /* 걸음: 빠르게 들어와 천천히 멈추고, 발은 움직인 거리만큼만 디뎌요 */
  await walk(3.6, GX, 1500, k => 1 - Math.pow(1 - k, 1.8)); if (per) await pose(d, { ...HR, turn: GU }, 460); else guest.position.y = 0;
}
async function walk(x0, x1, ms, e) {
  const d = S.gu, per = guest === d.root, end = x1 < x0, y0 = clock; await tween(ms, (q, k) => { const x = x0 + (x1 - x0) * q; guest.position.x = x; const amp = end ? Math.min(1, (1 - k) * 3.2) : Math.min(1, k * 5), a = Math.abs(x - x0) * 6.6, s = Math.sin(a) * amp;
    if (!per) { guest.position.y = Math.abs(s) * .045; return; } const P = d.P; P.legR = s * .5; P.legL = -s * .5; P.hop = Math.abs(Math.cos(a)) * .022 * amp; P.sway = Math.sin(a) * .028 * amp; P.shL = s * .36; P.elL = .3;
    /* 물건을 든 팔은 흔들지 않고, 걸음에 맞춰 아주 조금만 오르내려요 */
    if (load) { P.shR = ARM.shR + Math.abs(s) * .035; P.elR = ARM.elR - Math.abs(s) * .03; } else P.shR = -s * .36; }, e);
}
async function leave() { const d = S.gu, per = guest === d.root; if (!guest) return; if (per) await pose(d, { ...HR, turn: -Math.PI / 2 }, 420); await walk(guest.position.x, 3.9, 1250, k => Math.pow(k, 1.35)); S.show(null); guest = null; }
/* 말하는 동안 손짓 */
const talkTo = (d, on) => { if (!on) { loops.delete(d); pose(d, HR, 250); return; } const t0 = clock; loops.set(d, c => { const q = c - t0; const L = load ? "L" : "R"; d.P["sh" + L] = .75 + Math.sin(q * 5) * .25; d.P["el" + L] = 1.1 + Math.sin(q * 5 + 1) * .3; d.P.hop = Math.abs(Math.sin(q * 6)) * .018; d.P.sway = Math.sin(q * 3) * .03; }); };
const talkDev = on => { if (!guest || guest === S.gu.root) return; if (!on) { loops.delete("dev"); guest.scale.setScalar(1); return; } const t0 = clock; loops.set("dev", c => guest.scale.setScalar(1 + Math.abs(Math.sin((c - t0) * 6)) * .025)); };
async function door(open) { if (open) { tone(200, .2, "sawtooth", .04); await tween(420, k => { S.wheel.rotation.z = -k * 3.2; }); S.inner.intensity = 5; await tween(520, k => { S.hinge.rotation.y = -k * 1.95; }); } else { await tween(420, k => { S.hinge.rotation.y = -1.95 * (1 - k); }); S.inner.intensity = 0; tone(110, .16, "square", .12); clack(.5); await tween(380, k => { S.wheel.rotation.z = -3.2 * (1 - k); }); } }
const key = k => ({ home: "pw" }[k] || k);
/* 카드가 금고에서 손님에게 날아가요 */
async function give(g) { const list = g.info.map(k => { const kk = key(k), c = S.cards[kk], m = S.fly(kk), p = S.V(0, 0, 0); if (c) { c.getWorldPosition(p); c.visible = false; } else p.set(-1.05, 1, -.5); m.position.copy(p); return { m, p }; }); tone(620, .25, "triangle", .12); await tween(850, k => list.forEach(({ m, p }, i) => { m.position.set(p.x + (GX - .55 + i * .3 - p.x) * k, p.y + (.75 - p.y) * k + Math.sin(k * Math.PI) * .45, p.z + (1.1 - p.z) * k); m.scale.setScalar(1 + k * .25); })); }
const back = () => { S.clearFly(); Object.values(S.cards).forEach(c => { c.visible = true; }); };

const bubble = g => { $("bub").innerHTML = `<div class="bt"><small>${g.who}</small><p>${g.say}</p></div><div class="ic">${g.info.map(k => `<div>${img(key(k))}<b>${INFO[k]}</b></div>`).join("")}</div>`; $("bub").className = "on"; };
const say = (t, p) => speak(t, p);
const stars = (n, tot, r) => { $("dots").innerHTML = Array.from({ length: tot }, (_, i) => `<i class="${i === n ? "now" : ""}">${r[i] === undefined ? i + 1 : r[i] ? img("star") : img("shield")}</i>`).join(""); };
const flash = (t, c) => { const b = $("big"); b.textContent = t; b.className = ""; void b.offsetWidth; b.className = "on " + c; };
const cheer = () => { const t0 = clock; loops.set(S.me, c => { const q = c - t0; S.me.P.hop = Math.abs(Math.sin(q * 5.2)) * .13; S.me.P.shR = S.me.P.shL = 2.5; S.me.P.outR = S.me.P.outL = .4; }); };
const calm = () => { loops.delete(S.me); Object.assign(S.me.P, REST); };
const BT = { no: { k: "no", t: "막기", e: "stop", c: "red" }, yes: { k: "yes", t: "열기", e: "door", c: "blue" }, ask: { k: "ask", t: "선생님께 여쭤보기", e: "bell", c: "yel" } };

/* 손님을 걸음 없이 제자리에 세워요 */
const stand = (n, x, turn) => { guest = S.show(n); load = S.holds(n); HR = load ? { ...REST, ...ARM } : REST; const per = guest === S.gu.root; Object.assign(S.gu.P, HR, { turn: per ? turn : 0 }); guest.rotation.y = per ? 0 : -.22; guest.position.set(x, 0, GZ); };
const pops = l => { const P = l.length > 3 ? [[6, 14], [30, 8], [56, 20], [14, 46], [44, 40], [70, 50]] : l.length === 3 ? [[8, 16], [36, 8], [30, 46]] : [[30, 12], [36, 40]]; $("ads").innerHTML = l.map(([e, t], i) => `<div style="left:${P[i][0]}%;top:${P[i][1]}%;animation-delay:${i * .16}s">${img(e)}<b>${t}</b></div>`).join(""); };
async function leak(g, id) {
  /* 잘못 열었을 때: 잃어버린 정보에 맞는 일이 생겨요 → 선생님께 알리고 신고해요 → 되찾아요 */
  const L = LEAK[g.info[0]]; await door(true); alive(id); await give(g); alive(id); $("bub").className = ""; S.sadMe(true); Object.assign(S.me.P, REST, { shR: 2.2, shL: 2.2, elR: 1.6, elL: 1.6 });
  if (L.scene === "fly") {
    lamp("#ff3b3b", 1); flash("앗!", "bad"); tone(180, .5, "sawtooth", .08); const t0 = clock, ks = Array.from({ length: 10 }, (_, i) => { const m = S.fly(L.fly || key(g.info[0])); m.position.set(GX - .4, .8, 1.1); return { m, a: i / 10 * 6.28, r: .5 + Math.random() * .5 }; });
    loops.set("leak", c => { const q = Math.min(1.6, c - t0); ks.forEach(o => o.m.position.set(GX - .4 + Math.cos(o.a) * q * 1.9 * o.r, .95 + Math.sin(o.a) * q * 1.2 * o.r, 1.1)); }); pops(L.pops); for (let i = 0; i < 6; i++) tone(880 + i % 2 * 200, .12, "square", .05, .2 + i * .18);
  } else {
    await leave(); alive(id); S.clearFly(); lamp("#ff3b3b", 1); stand(L.scene, 3.6, Math.PI / 2 + .25); S.house.visible = true; S.house.scale.setScalar(.01); await tween(350, k => S.house.scale.setScalar(Math.max(.01, k))); alive(id); flash("앗!", "bad"); tone(180, .5, "sawtooth", .08);
    await walk(3.6, 2.05, 1300, k => 1 - Math.pow(1 - k, 1.5)); alive(id); await pose(S.gu, { ...HR, turn: GU }, 300); alive(id); pops(L.pops); const t0 = clock, th = L.scene === "thief";
    loops.set("leak", c => { const q = c - t0, P = S.gu.P; P.hop = Math.abs(Math.sin(q * 4)) * .03; P.sway = Math.sin(q * 4) * .06; if (!th) { P.shL = 1.35 + Math.sin(q * 9) * .22; P.elL = .7; } }); for (let i = 0; i < 4; i++) tone(th ? 220 : i % 2 ? 660 : 830, .2, "triangle", .12, i * .3);
  }
  await say(L.line); alive(id); say("선생님께 바로 알려요."); await choose([{ k: "tell", t: "선생님께 알리기", e: "bell", c: "yel" }]); alive(id);
  say(L.act.n === "새 비밀번호" ? "선생님과 함께 비밀번호를 바꿔요." : `선생님과 함께 ${L.act.n}에 전화해요.`); await choose([{ k: "act", t: L.act.t, e: L.act.e, c: "blue" }]); alive(id);
  $("ads").innerHTML = `<div class="call">${img(L.act.i)}<b>${L.act.n}</b></div>`; const no = L.act.n === "112"; for (let i = 0; i < (no ? 6 : 2); i++) tone(no ? (i % 2 ? 620 : 830) : 660 + i * 220, .3, "triangle", .14, i * .28);
  loops.delete("leak"); if (L.scene !== "fly") { Object.assign(S.gu.P, HR, { shL: 2.2, elL: .6 }); await wait(500); alive(id); await pose(S.gu, { ...HR, turn: -Math.PI / 2 }, 220); await walk(2.05, 3.9, 800, k => k); S.show("none"); S.house.visible = true; guest = null; alive(id); }
  await say(L.fix); alive(id); S.sadMe(false); $("ads").innerHTML = ""; back(); lamp("#43d17a"); Object.assign(S.me.P, REST); S.house.visible = false; if (L.scene !== "fly") stand(g.id, GX, GU); await door(false); alive(id);
}
async function meet(g, id, lv) {
  $("bub").className = ""; await enter(g); alive(id); let tries = 0, k0 = "";
  for (;;) {
    bubble(g); $("say").textContent = ""; talkTo(S.gu, guest === S.gu.root); talkDev(true); await speak(g.say, g.pitch, 1); alive(id); talkTo(S.gu, false); talkDev(false);
    /* 쉬움: 위험하면 금고가 빨갛게 떨리고, 부탁한 정보가 반짝여요 */
    if (lv === 0 || tries) { $("bub").classList.add("tip"); if (g.ans === "yes") $("bub").classList.add("ok"); if (g.ans !== "yes") { lamp("#ff3b3b", 1); const t0 = clock; loops.set("shake", c => { S.safe.rotation.z = Math.sin((c - t0) * 34) * .012; }); } else lamp("#43d17a"); }
    $("help").hidden = lv === 0; $("help").onclick = () => say(g.hint); say(tries ? g.hint : lv === 2 ? "어떻게 할까요?" : "문을 열까요, 막을까요?");
    const k = await choose(lv === 2 ? [BT.no, BT.yes, BT.ask] : [BT.no, BT.yes]); alive(id); $("help").hidden = true; loops.delete("shake"); S.safe.rotation.z = 0; lamp("#43d17a"); hush();
    k0 = k; if (k === g.ans || g.also === k) break; tries++;
    if (k === "yes") { await leak(g, id); alive(id); await say("괜찮아요. 다시 해 봐요."); }
    else if (k === "ask") { await say(g.ans === "no" ? "선생님이 알려 주지 말라고 하세요. 막아 볼까요?" : "선생님이 괜찮다고 하세요. 꼭 필요한 부탁이에요."); }
    else if (g.ans === "yes") { S.sadGu(true); pose(S.gu, { dip: .05, lean: .15, shL: .2 }, 300); await say("이분은 꼭 필요해서 물었어요. 다시 해 봐요."); S.sadGu(false); await pose(S.gu, HR, 250); }
    else await say("막아도 좋아요. 헷갈릴 때는 선생님께 여쭤보면 더 좋아요. 다시 해 봐요.");
    alive(id);
  }
  if (g.ans === "yes") { await door(true); alive(id); await give(g); alive(id); $("bub").innerHTML = `<div class="bt"><small>${g.who}</small><p>${g.bye}</p></div>`; pose(S.gu, { lean: .3 }, 300); await speak(g.bye, g.pitch, 1); alive(id); pose(S.gu, HR, 250); S.clearFly(); back(); await door(false); alive(id); }
  else {
    const no = k0 === "no", ref = no && g.also ? g.refuse2 : g.refuse; $("say").textContent = ""; $("bub").className = "me on"; $("bub").innerHTML = `<div class="bt"><p>${ref}</p></div>`; pose(S.me, { shR: 1.45, elR: .1, outR: .1 }, 250); if (no) { S.shield.visible = true; tone(330, .2, "triangle", .2); tween(420, k => S.shield.scale.setScalar(.2 + k * 1.05)); } else { tone(988, .5, "sine", .2); tone(784, .6, "sine", .2, .2); }
    await speak(ref, 1.25, 1); alive(id); $("bub").className = "on"; $("bub").innerHTML = `<div class="bt"><small>${g.who}</small><p>${g.bye}</p></div>`; if (g.bye !== "…") await speak(g.bye, g.pitch, 1); else await wait(600); alive(id); S.shield.visible = false; pose(S.me, REST, 250);
  }
  if (lv === 2) { $("bub").className = ""; say("왜 그렇게 했나요?"); for (;;) { const a = [{ k: "a", t: g.why[0], c: "say" }, { k: "b", t: g.why[1], c: "say" }]; if (Math.random() < .5) a.reverse(); const k = await choose(a); alive(id); if (k === "a") break; await say("무엇을 달라고 했는지 다시 생각해 봐요."); alive(id); } }
  $("bub").className = ""; flash(tries ? "해냈어요!" : "잘했어요!", "good"); win(); S.burst(-2, 1.4, .8); cheer(); await say(k0 === "no" && g.also ? g.rule2 : g.rule); alive(id); calm(); $("big").className = ""; await leave(); alive(id); return !tries;
}
/* 마지막: 학교 컴퓨터에서 로그아웃 */
async function last(id) {
  const g = GUESTS.find(x => x.id === "school"); $("bub").className = ""; await enter(g); alive(id); let ok = true;
  for (;;) { $("bub").className = "on"; $("bub").innerHTML = `<div class="bt"><small>학교 컴퓨터</small><p>컴퓨터를 다 썼어요. 어떻게 할까요?</p></div><div class="ic"><div>${img("pc")}<b>여럿이 써요</b></div></div>`; await say("학교 컴퓨터를 다 썼어요. 어떻게 할까요?"); alive(id);
    const k = await choose([{ k: "go", t: "그냥 가기", e: "door" }, { k: "out", t: "로그아웃", e: "lock", c: "yel" }]); alive(id); if (k === "out") break; ok = false; S.sadMe(true); lamp("#ff3b3b", 1); flash("앗!", "bad"); $("ads").innerHTML = `<div class="call">${img("name")}<b>다음 사람이 내 정보를 봤어요</b></div>`; await say("그냥 갔더니 다음 사람이 내 정보를 봤어요. 다시 해 봐요."); alive(id); $("ads").innerHTML = ""; S.sadMe(false); lamp("#43d17a"); }
  $("bub").className = ""; flash("철컥!", "good"); tone(110, .16, "square", .14); clack(.6); await tween(400, k => { S.wheel.rotation.z = -3.2 * k; }); S.wheel.rotation.z = 0; win(); S.burst(-1, 1.6, .8); cheer(); await say("로그아웃했어요. 학교 컴퓨터는 다 쓰면 꼭 로그아웃해요."); alive(id); calm(); await leave(); return ok;
}
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
let prev = [];
function deal(lv, n) { const by = k => shuffle(GUESTS.filter(g => g.ans === k)).sort((a, b) => prev.includes(a.id) - prev.includes(b.id)); const y = 2, a = lv === 2 ? 1 : 0; let l; do { l = shuffle([...by("no").slice(0, n - y - a), ...by("yes").slice(0, y), ...by("ask").slice(0, a)]); } while (l[0].ans === "yes" && Math.random() < .7); prev = l.map(g => g.id); return l; }
async function game() {
  const id = ++run, lv = O.lv, list = window.VAULT.force || deal(lv, Math.max(5, O.who.length)), res = []; reset(); go("play");
  try {
    for (let i = 0; i < list.length; i++) { const c = O.who[i % O.who.length]; S.me.color(TEAM[c][1]); $("turn").innerHTML = `${icon(c)}<b>${esc(nick(c))}</b>`; stars(i, list.length + 1, res); if (O.who.length > 1) await say(turnCall(c)); else if (!i) await say("금고에 내 정보가 있어요. 손님의 부탁을 잘 들어요."); alive(id); res.push(await meet(list[i], id, lv)); alive(id); }
    const c = O.who[list.length % O.who.length]; S.me.color(TEAM[c][1]); $("turn").innerHTML = `${icon(c)}<b>${esc(nick(c))}</b>`; stars(list.length, list.length + 1, res); res.push(await last(id)); alive(id);
    $("rs").innerHTML = res.map(r => img(r ? "star" : "shield")).join(""); go("end"); win(); const ps = [...document.querySelectorAll(".pr")]; await say("금고를 끝까지 지켰어요! 우리의 약속을 함께 읽어요."); for (const p of ps) { alive(id); p.classList.add("on"); await say(p.dataset.say); p.classList.remove("on"); }
  } catch (e) { if (!(e instanceof Stop)) throw e; }
}
function reset() { S.sadMe(false); S.sadGu(false); anims.clear(); loops.clear(); noActs(); S.show(null); guest = null; S.clearFly(); back(); S.shield.visible = false; S.hinge.rotation.y = 0; S.wheel.rotation.z = 0; S.safe.rotation.z = 0; S.inner.intensity = 0; lamp("#43d17a"); Object.assign(S.me.P, REST, { turn: ME }); $("bub").className = ""; $("ads").innerHTML = ""; $("big").className = ""; $("help").hidden = true; $("say").textContent = ""; }
function go(v) { $("stage").dataset.v = v; if (v !== "cover") $("cover").classList.add("off"); size(); }
const pick = () => { run++; hush(); reset(); go("pick"); paintPick(); speak("함께할 물방울을 모두 누르세요. 다 고르면 시작을 누르세요."); };
$("startBtn").onclick = () => { try { AC(); } catch (e) {} win(); pick(); }; $("start").onclick = $("again").onclick = () => { hush(); game(); }; $("other").onclick = $("restart").onclick = pick;
document.querySelectorAll(".pr").forEach(p => { p.onclick = () => speak(p.dataset.say); });
$("home").onclick = () => { hush(); try { top.location.href = new URL($("rp-view").dataset.home, location.href).href; } catch (e) {} };
$("snd").onclick = e => { sound = !sound; e.target.textContent = sound ? "소리 켜짐" : "소리 꺼짐"; e.target.setAttribute("aria-pressed", sound); if (!sound) hush(); };
window.VAULT = { ready: false, GUESTS, O, get S() { return S; }, set speed(v) { simSpeed = v; }, set mute(v) { sound = !v; } };
document.querySelectorAll("[data-e]").forEach(i => { i.src = E[i.dataset.e]; });
(async () => { paintPick(); try { await document.fonts.load('40px "Ripple Round"', "공짜"); } catch (e) {} try { S = build($("cv"), E); } catch (e) { console.error(e); $("nogl").hidden = false; return; } S.me.color(TEAM[0][1]); S.me.P.turn = ME; reset(); size(); addEventListener("resize", size); new ResizeObserver(size).observe($("field")); requestAnimationFrame(frame); window.VAULT.ready = true; $("startBtn").disabled = false; $("startBtn").textContent = "▶ 시작하기"; })();
