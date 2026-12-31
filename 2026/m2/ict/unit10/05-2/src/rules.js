/* 진짜 볼링 점수 규칙. N = 한 경기의 판 수(3, 5, 10). 마지막 판만 보너스 공이 있어요. */
export const sum = a => a.reduce((x, y) => x + y, 0);
/* 이 판이 끝났는지 */
export function done(f, last) {
  if (!last) return f[0] === 10 || f.length === 2;
  if (f.length < 2) return false;
  return f.length === 3 || (f[0] !== 10 && f[0] + f[1] < 10);
}
/* 다음 공을 굴릴 때 핀 10개를 새로 세우는지 (마지막 판에서만 생겨요) */
export function fresh(f) {
  if (!f.length) return true;
  if (f.length === 1) return f[0] === 10;
  return (f[0] === 10 && f[1] === 10) || (f[0] !== 10 && f[0] + f[1] === 10);
}
/* 판마다 이어 더한 점수. 보너스를 아직 모르면 null */
export function totals(frames, N) {
  const out = []; let t = 0, open = false;
  for (let i = 0; i < N; i++) {
    const f = frames[i]; let s = null;
    if (f && f.length && done(f, i === N - 1)) {
      if (i === N - 1) s = sum(f);
      else {
        const nx = frames.slice(i + 1).flat();
        if (f[0] === 10) s = nx.length >= 2 ? 10 + nx[0] + nx[1] : null;
        else if (f[0] + f[1] === 10) s = nx.length >= 1 ? 10 + nx[0] : null;
        else s = f[0] + f[1];
      }
    }
    if (s === null || open) { open = true; out.push(null); } else out.push(t += s);
  }
  return out;
}
/* 점수판에 쓰는 표시: X 스트라이크, / 스페어, - 0개 */
export function marks(f) {
  const r = []; let left = 10, first = true;
  f.forEach(n => {
    const all = n === left;
    r.push(all ? (first ? "X" : "/") : n === 0 ? "-" : String(n));
    if (all || !first) { left = 10; first = true; } else { left -= n; first = false; }
  });
  return r;
}
/* 지금까지의 점수: 정해진 점수 + 아직 보너스를 기다리는 판에서 쓰러뜨린 핀 */
export const sure = (frames, N) => { const t = totals(frames, N), k = t.indexOf(null); if (k < 0) return t[N - 1]; return (k ? t[k - 1] : 0) + sum(frames.slice(k).flat()); };
