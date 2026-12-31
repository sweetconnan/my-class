/* 볼링장 물리: 실제 핀·공·레인 크기와 무게 (레인 길이만 화면에 맞게 줄임) */
export const L = { w: 1.05, gut: .24, head: -8, row: .264, gap: .3048, end: -8.95, pit: -9.9, ballR: .108, pinH: .381 };
export const PROFILE = [[.0258,0],[.036,.019],[.0498,.057],[.0565,.086],[.0605,.114],[.0572,.149],[.045,.186],[.0334,.219],[.0245,.25],[.0229,.275],[.0238,.298],[.0287,.32],[.0322,.343],[.029,.362],[.018,.376],[0,.381]];
export const SPOTS = (() => { const a = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) a.push([(i - r / 2) * L.gap, L.head - r * L.row]); return a; })();
const ring = (p0, p1, y0) => { const v = []; PROFILE.filter(p => p[1] >= p0 && p[1] <= p1).forEach(([r, y]) => { if (r === 0) v.push(0, y - y0, 0); else for (let k = 0; k < 12; k++) v.push(Math.cos(k / 6 * Math.PI) * r, y - y0, Math.sin(k / 6 * Math.PI) * r); }); return new Float32Array(v); };
export const COM = .147;
export class Alley {
  constructor(R) {
    this.R = R; const w = this.w = new R.World({ x: 0, y: -9.81, z: 0 }); w.timestep = 1 / 120; w.integrationParameters.numSolverIterations = 8;
    const box = (x, y, z, hx, hy, hz, f = .3, e = .1) => w.createCollider(R.ColliderDesc.cuboid(hx, hy, hz).setTranslation(x, y, z).setFriction(f).setRestitution(e));
    const mid = (2 + L.end) / 2, half = (2 - L.end) / 2, hw = L.w / 2, G = L.gut;
    box(0, -.1, mid, hw, .1, half, .28);
    for (const s of [-1, 1]) {
      box(s * (hw + G / 2), -.21, mid, G / 2, .1, half, .4);
      box(s * (hw + G + .05), .1, mid, .05, .32, half, .3, .1);
      box(s * (hw + G + .05), .4, (L.end + L.pit) / 2, .05, .7, (L.end - L.pit) / 2 + .1, .3, .2);
    }
    /* 핀 옆 벽(킥백): 핀이 튕겨 나와 다른 핀을 맞혀요 */
    for (const s of [-1, 1]) box(s * (hw + G + .05), .35, L.head - .5, .05, .6, .7, .3, .35);
    box(0, -.42, (L.end + L.pit) / 2 - .1, 1, .1, .7, .8);
    box(0, .4, L.pit - .05, 1.2, 1, .05, .8, 0);
    this.rails = [];
    this.pins = [];
  }
  bumper(on) {
    this.rails.forEach(c => this.w.removeCollider(c, false)); this.rails = [];
    if (on) for (const s of [-1, 1]) this.rails.push(this.w.createCollider(this.R.ColliderDesc.cuboid(.02, .12, (7.2 + 0) / 2).setTranslation(s * (L.w / 2 + .02), .1, -3.7).setRestitution(.7).setFriction(.05)));
  }
  addPin(i, x, z) {
    const R = this.R, b = this.w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x, COM, z).setAngularDamping(.25).setLinearDamping(.05).setCcdEnabled(true));
    for (const [a, c, m] of [[0, .22, 1.2], [.219, .381, .33]]) this.w.createCollider(R.ColliderDesc.convexHull(ring(a, c, COM)).setMass(m).setFriction(.35).setRestitution(.55), b);
    b.sleep(); this.pins.push({ i, b, x, z, down: false });
  }
  clear() { this.pins.forEach(p => this.w.removeRigidBody(p.b)); this.pins = []; }
  rack() { this.clear(); SPOTS.forEach(([x, z], i) => this.addPin(i, x, z)); }
  /* 서 있는 핀만 남겨 똑바로 세워요. 밀린 핀은 밀린 자리에 그대로 (진짜 규칙) */
  respot() { const k = this.pins.filter(p => !this.fell(p)).map(p => { const t = p.b.translation(); return [p.i, t.x, t.z]; }); this.clear(); k.forEach(a => this.addPin(...a)); }
  fell(p) { const q = p.b.rotation(), t = p.b.translation(); return 1 - 2 * (q.x * q.x + q.z * q.z) < .85 || t.y < COM - .05 || t.y > COM + .12; }
  /* 공 굴리기: x 놓는 자리, tx 핀 앞에서 닿을 자리, v 빠르기(m/s) */
  roll(x, tx, v) {
    this.gone(); const R = this.R, d = Math.hypot(tx - x, L.head), vx = (tx - x) / d * v, vz = L.head / d * v, r = L.ballR;
    const b = this.ball = this.w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x, r + .005, -.1).setLinvel(vx, 0, vz).setAngvel({ x: vz / r, y: 0, z: -vx / r }).setCcdEnabled(true).setAngularDamping(.02));
    this.w.createCollider(R.ColliderDesc.ball(r).setMass(6).setFriction(.12).setRestitution(.1), b); this.t = 0; this.hit = 0;
  }
  gone() { if (this.ball) { this.w.removeRigidBody(this.ball); this.ball = null; } }
  /* 핀을 쓸어 내는 막대: 도랑 안까지 닿는 날개가 있어요 */
  barOn(z) {
    const R = this.R, b = this.bar = this.w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(0, 0, z)), c = (hx, hy, x, y) => this.w.createCollider(R.ColliderDesc.cuboid(hx, hy, .03).setTranslation(x, y, 0).setFriction(.2).setRestitution(0), b);
    c(L.w / 2 + L.gut, .13, 0, .15); for (const s of [-1, 1]) c(L.gut / 2 - .02, .07, s * (L.w / 2 + L.gut / 2), -.03);
    this.pins.forEach(p => p.b.wakeUp());
  }
  barTo(z) { this.bar.setNextKinematicTranslation({ x: 0, y: 0, z }); }
  barOff() { if (this.bar) { this.w.removeRigidBody(this.bar); this.bar = null; } }
  take(p) { this.w.removeRigidBody(p.b); this.pins = this.pins.filter(q => q !== p); }
  step() { this.w.step(); this.t += 1 / 120; }
  speed() { return this.pins.reduce((m, p) => { const v = p.b.linvel(), a = p.b.angvel(), t = p.b.translation(); return t.y < -.02 ? m : Math.max(m, Math.hypot(v.x, v.y, v.z) + Math.hypot(a.x, a.y, a.z) * .1); }, 0); }
  count() { return this.pins.filter(p => this.fell(p)).length; }
}
