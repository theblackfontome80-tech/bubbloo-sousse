import { THREE, W, H, C, World, Char, makeHouse, makeZzz, makePalm, makeLamp, textSprite, glowSprite, canvasTex, mesh, kf, seg, ease, easeOut, easeBack, lerp, rng, pill, moonIcon, vignette, flash, star, FONT, M } from './engine.js';

// ---------------- helpers ----------------
const P3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = a => new THREE.Vector3(...a);
function cam(w, p0, p1, l0, l1, u, fov = 50, e = ease) { const k = e(clamp01(u)); w.look(P3(p0, p1, k), P3(l0, l1, k), fov); }
const clamp01 = x => Math.min(1, Math.max(0, x));
function face(h, dir) { h.g.rotation.set(0, Math.atan2(dir[0], dir[2]), 0); }
function hop(h, a, b, u, Hh = 4) {
  u = clamp01(u); const p = P3(a, b, u); p[1] += Math.sin(u * Math.PI) * Hh; h.g.position.set(...p);
  if (Math.hypot(b[0] - a[0], b[2] - a[2]) > .1) face(h, [b[0] - a[0], 0, b[2] - a[2]]);
  if (u > 0 && u < 1) { h.legL.rotation.x = -.9; h.legR.rotation.x = .5; h.armL.rotation.x = -2.6; h.armR.rotation.x = -2.2; h.armL.rotation.z = -.3; h.armR.rotation.z = .3; }
}
function hopChain(h, pts, u, Hh = 4) { const n = pts.length - 1; const k = Math.min(n - 1, Math.floor(u * n)); hop(h, pts[k], pts[k + 1], u * n - k, Hh); return k; }
function walk(h, a, b, u, t, sp = 9.5) { const p = P3(a, b, clamp01(u)); h.g.position.set(...p); face(h, [b[0] - a[0], 0, b[2] - a[2]]); if (u < 1) h.walk(t * sp); }
const headPos = h => { const v = new THREE.Vector3(); h.head.getWorldPosition(v); return [v.x, v.y + .7, v.z]; };
const punch = (lt, t0, k = 1) => { const u = lt - t0; if (u < 0 || u > .7) return { zoom: 1, shake: 0, fl: 0 }; return { zoom: 1 + .12 * k * Math.exp(-u * 7), shake: 22 * k * Math.exp(-u * 6), fl: .7 * Math.exp(-u * 9) }; };
const DARK = { fog: .0075, top: '#000000', mid: '#04050d', bot: '#0d0b22', amb: .55, sunI: .5 };
const heroChar = (o = {}) => new Char({ shirt: '#17171c', pants: '#0b0b0e', shoes: '#f2f2f2', hair: '#0c0c0c', skin: '#7A4B2C', logo: false, face: 'happy', ...o });
const friendChar = () => new Char({ shirt: '#3b2a6b', pants: '#111', shoes: '#ddd', hair: '#2b1a10', skin: '#E0B08A', logo: false, face: 'happy', cap: '#111' });
function setLit(w, k) { (w.litWins || []).forEach(wn => { if (!wn.userData.on) wn.userData.on = wn.material; wn.material = wn.userData.off < k ? wn.userData.on : M.winDark; }); }
function leftRoofs(w) { return w.houses.filter(h => h.userData.side === -1).sort((a, b) => b.position.z - a.position.z).map(h => ({ h, p: [h.position.x, h.userData.h, h.position.z] })); }
function rightRoofs(w) { return w.houses.filter(h => h.userData.side === 1).sort((a, b) => b.position.z - a.position.z).map(h => ({ h, p: [h.position.x, h.userData.h, h.position.z] })); }
function moonShot(w, hero, D, fov = 18) { const hp = new THREE.Vector3(...headPos(hero)); const dir = w.moon.position.clone().sub(hp).normalize(); const dh = new THREE.Vector3(dir.x, 0, dir.z).normalize(); const d = D * .35; w.look([hp.x - dh.x * d, hp.y + 1.2, hp.z - dh.z * d], [hp.x + dh.x * 30, hp.y + 13, hp.z + dh.z * 30], 50); return dir; }
function makeBedroom(s, x0) {
  const R = new THREE.Group(); R.position.set(x0, 0, 0); s.add(R); const L = c => new THREE.MeshLambertMaterial({ color: c });
  mesh(new THREE.BoxGeometry(24, .4, 20), L('#2a2420'), 0, 0, 0, R);
  mesh(new THREE.BoxGeometry(24, 16, .4), L('#1c2040'), 0, 8, -10, R); mesh(new THREE.BoxGeometry(.4, 16, 20), L('#181c38'), -12, 8, 0, R);
  const winTex = canvasTex(256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#000'); gr.addColorStop(1, '#141030'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#FFF4D2'; g.beginPath(); g.arc(180, 70, 26, 0, 7); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 30; i++) g.fillRect((i * 71) % 256, (i * 37) % 160, 2, 2); g.fillStyle = '#05060c'; for (let i = 0; i < 6; i++) g.fillRect(i * 44, 170 + (i % 3) * 18, 40, 90); });
  mesh(new THREE.BoxGeometry(7, 6, .2), new THREE.MeshBasicMaterial({ map: winTex }), 5, 9, -9.7, R);
  mesh(new THREE.BoxGeometry(7.6, .5, .6), L('#888'), 5, 5.8, -9.5, R);
  mesh(new THREE.BoxGeometry(7, 1.6, 12), L('#d8d8e0'), -6, 1.6, -2, R); mesh(new THREE.BoxGeometry(7.4, 1.2, 12.4), L('#2b1d14'), -6, .6, -2, R);
  mesh(new THREE.BoxGeometry(7.1, .6, 8), L('#20203a'), -6, 2.6, .2, R); mesh(new THREE.BoxGeometry(4, .8, 2.2), L('#ddd'), -6, 2.8, -6.3, R);
  mesh(new THREE.BoxGeometry(3, 3, 3), L('#2b1d14'), 0, 1.5, -6, R);
  const ph = mesh(new THREE.BoxGeometry(1.2, .1, 2), new THREE.MeshBasicMaterial({ color: '#9fb4ff' }), 0, 3.06, -6, R);
  const moonL = new THREE.SpotLight('#9fb0ff', 400, 60, .6, .6, 1); moonL.position.set(5, 12, -12); moonL.target.position.set(-6, 0, 2); R.add(moonL); R.add(moonL.target);
  const amb = new THREE.PointLight('#5060c0', 30, 40, 1); amb.position.set(0, 12, 8); R.add(amb);
  return { R, bed: [x0 - 6, 3.2, -1], win: [x0 + 5, 9, -9.5] };
}
function confettiDraw(g, u, n = 80) { for (let i = 0; i < n; i++) { g.fillStyle = ['#ff3b6b', '#ffc83d', '#3be38a', '#3bb8ff', '#fff'][i % 5]; g.save(); g.translate((i * 137) % W + Math.sin(u * 3 + i) * 40, -100 - (i * 53) % 600 + u * 900); g.rotate(u * 5 + i); g.fillRect(-8, -4, 16, 8); g.restore(); } }

// ---------------- captions synced to voice ----------------
function voiceCaption(g, b, t) {
  const words = b.text.replace(/\.\.\./g, '…').split(' ');
  const lens = words.map(w => w.length + 2); const tot = lens.reduce((a, x) => a + x, 0);
  const vs = b.t0 + .15, vd = b.vd * .95; let acc = 0; const wt = lens.map(l => { const r = vs + acc / tot * vd; acc += l; return r; });
  const chunks = []; let cur = [];
  words.forEach((w, i) => { cur.push(i); if (cur.length >= 4 || /[.,?!…]$/.test(w)) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  let ci = -1; chunks.forEach((c, k) => { if (t >= wt[c[0]] - .05) ci = k; }); if (ci < 0) return;
  const c = chunks[ci]; const size = 96; g.save(); g.font = `${size}px ${FONT}`; g.lineJoin = 'round'; g.textBaseline = 'middle';
  const sp = size * .3; const ws = c.map(i => g.measureText(words[i]).width);
  // wrap into max 2 lines
  const lines = [[]]; let lw = 0; c.forEach((i, k) => { if (lw + ws[k] > 920 && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(k); lw += ws[k] + sp; });
  const age = t - wt[c[0]]; const pop = easeBack(clamp01(age / .16));
  lines.forEach((ln, li) => {
    const tw = ln.reduce((a, k) => a + ws[k], 0) + sp * (ln.length - 1); let x = W / 2 - tw / 2; const y = 1210 + li * size * 1.1;
    ln.forEach(k => { const i = c[k]; const active = t >= wt[i] && (i === words.length - 1 || t < wt[i + 1]) && t < vs + vd + .2; const shown = t >= wt[i] - .02;
      g.save(); g.translate(x + ws[k] / 2, y); const s = (active ? 1.1 : 1) * pop; g.scale(s, s); g.globalAlpha = shown ? 1 : .0;
      g.lineWidth = size * .2; g.strokeStyle = '#000'; g.strokeText(words[i], -ws[k] / 2, 0); g.fillStyle = active ? C.yellow : '#fff'; g.fillText(words[i], -ws[k] / 2, 0); g.restore(); x += ws[k] + sp; });
  });
  g.restore();
}
function subscribe(g, lt) {
  const v = easeBack(clamp01((lt - .2) / .4)); if (v <= 0) return; g.save(); g.translate(W / 2, 1520); g.scale(v, v);
  const pressed = lt > 1.6; g.fillStyle = pressed ? '#3a3a44' : '#ff2d55'; g.beginPath(); g.roundRect(-260, -70, 520, 140, 70); g.fill();
  g.fillStyle = '#fff'; g.font = `70px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(pressed ? 'ABONNÉ ✓' : 'S\'ABONNER', 0, 6);
  const hx = lerp(320, 60, easeOut(clamp01((lt - .6) / .8))), hy = lerp(260, 40, easeOut(clamp01((lt - .6) / .8))); g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 6; g.beginPath(); g.roundRect(hx - 22, hy - 10, 44, 80, 18); g.fill(); g.stroke(); g.beginPath(); g.roundRect(hx - 14, hy - 50, 26, 60, 12); g.fill(); g.stroke();
  g.restore();
}

// ---------------- story runner ----------------
async function story(name, build) {
  const VJ = await (await fetch(`voice/${name}.json`)).json();
  const S = build(); const beats = S.beats; const n = VJ.durs.length;
  if (beats.length !== n) throw new Error(`${name}: ${beats.length} beats vs ${n} lines`);
  const TOTAL = 60, lead = .5; const ws = beats.map(b => b.w ?? 1); const sw = ws.reduce((a, x) => a + x, 0);
  const free = Math.max(n * .35, TOTAL - lead - .3 - VJ.durs.reduce((a, x) => a + x, 0));
  let t = lead; const B = beats.map((b, i) => { const d = VJ.durs[i] + free * ws[i] / sw; const o = { ...b, i, t0: i === 0 ? 0 : t, vt: t, vd: VJ.durs[i], d: i === 0 ? d + lead : d, text: VJ.lines[i] }; o.t0 = i === 0 ? 0 : t; t += d; return o; });
  B.forEach(b => { b.t0v = b.vt; });
  const dur = t + .3; let music = 'amb'; B.forEach(b => { if (b.music) music = b.music; b.mus = music; });
  const w = S.world;
  const find = tt => { let b = B[0]; for (const x of B) if (tt >= x.t0) b = x; return b; };
  return {
    dur, world: w,
    update(tt) { const b = find(tt); const lt = tt - b.t0; const u = lt / b.d; w.update(tt); S.reset && S.reset(tt); return b.shot({ t: tt, lt, u, b, w }) || {}; },
    hud(g, tt) { const b = find(tt); const lt = tt - b.t0; vignette(g, .6); if (S.hud) S.hud(g, tt, b, lt); const bb = { ...b, t0: b.vt }; if (!window.NOCAP) voiceCaption(g, bb, tt); if (b.hud) b.hud(g, { t: tt, lt, u: lt / b.d, b }); if (b.i === n - 1) subscribe(g, lt); const fo = clamp01((tt - (dur - .5)) / .5); flash(g, fo, '0,0,0'); },
    timeline() { return { dur, voice: B.map(b => [b.vt + .15, `voice/${name}_${b.i}.wav`]), sfx: B.flatMap(b => (b.sfx || []).map(([x, nm, gn]) => [b.t0 + (typeof x === 'string' ? parseFloat(x.slice(1)) * b.d : x), nm, gn ?? 1])), music: B.map((b, i) => [b.t0, b.mus]).filter((m, i, a) => i === 0 || m[1] !== a[i - 1][1]) }; }
  };
}

// ======================= S1 : Ma ville la nuit =======================
function s1() {
  const w = new World(); w.night(DARK); w.ground(); w.street({ seed: 5, shop: false, litFrac: .4 });
  const s = w.scene; const hero = heroChar(); s.add(hero.g); const room = makeBedroom(s, 300);
  const L = leftRoofs(w); const r2 = L[2].p, r3 = L[3].p, r4 = L[4].p;
  const bigZ = textSprite('Zzz', { size: 4, color: '#cfe3ff', stroke: '#1b2a6b' }); s.add(bigZ); bigZ.visible = false;
  const reset = () => { hero.reset(); hero.g.rotation.set(0, 0, 0); hero.g.visible = true; bigZ.visible = false; w.fill.intensity = 7; };
  const beats = [
    { music: 'amb', w: 1.2, sfx: [['u0.25', 'click', .5], ['u0.45', 'click', .5], ['u0.65', 'click', .5]], shot: ({ u, w }) => { setLit(w, 1 - u * 1.15); hero.g.visible = false; cam(w, [0, 70, 40], [0, 50, 12], [0, 0, -80], [0, 0, -90], u, 55, x => x); } },
    { w: 1, shot: ({ u, w }) => { setLit(w, 0); hero.g.visible = false; cam(w, [0, 3, 6], [0, 3.6, -16], [0, 3, -80], [0, 3.4, -90], u, 55, x => x); } },
    { w: .8, shot: ({ u, w }) => { hero.g.visible = false; cam(w, [6, 3, -28], [6, 3.5, -46], [-14, 15, -36], [-14, 15, -54], u, 55, x => x); } },
    { w: 1, sfx: [['u0.45', 'boom', .9]], shot: ({ u, lt, b, w }) => { const ow = u > .45; hero.face(ow ? 'wow' : 'sleep'); hero.g.position.set(...room.bed); hero.g.position.y = 3.3; hero.g.position.z = room.bed[2] + 2.8; hero.g.rotation.set(-Math.PI / 2, 0, 0); w.fill.intensity = 10; cam(w, [room.bed[0] + .5, 15, room.bed[2] + 1], [room.bed[0] + .2, 9.5, room.bed[2] + 1.2], [room.bed[0], 3, room.bed[2] + .5], [room.bed[0], 3, room.bed[2] + .6], u, 45, x => x); const p = punch(u * b.d, .45 * b.d); return { zoom: p.zoom, shake: p.shake }; } },
    { music: 'beat', w: 1.4, sfx: [['u0.78', 'whoosh', .9]], shot: ({ u, lt, w }) => { w.fill.intensity = 10; const bed = room.bed; hero.face('smug');
        if (u < .25) { hero.g.position.set(bed[0], 3.3, bed[2] + 2.8); hero.g.rotation.set(lerp(-Math.PI / 2, 0, ease(u / .25)), 0, 0); }
        else if (u < .75) walk(hero, [bed[0] + 2, .2, bed[2] + 3], [room.win[0], .2, -6], (u - .25) / .5, lt);
        else hop(hero, [room.win[0], .2, -6], [room.win[0], 7, -12], (u - .75) / .25, 3);
        cam(w, [306, 10, 14], [304, 9, 12], [298, 4, -3], [303, 5, -6], u, 52); } },
    { w: 1.2, sfx: [['u0.0', 'steps', .6]], shot: ({ u, lt, w }) => { hero.face('cool'); walk(hero, [0, .55, -6], [0, .55, -30], u, lt); const p = hero.g.position; w.look([p.x + 2.5, 5.5, p.z + 12], [p.x - .5, 4, p.z - 20], 55); } },
    { w: 1.2, shot: ({ u, lt, w }) => { hero.face('cool'); walk(hero, [0, .55, -30], [0, .55, -48], u, lt); const p = hero.g.position; w.look([lerp(5, -3, u), 4.6, p.z - 10], [0, 4.6, p.z], 48); } },
    { w: 1.2, sfx: [['u0.15', 'snore', 1], ['u0.55', 'snore', 1]], shot: ({ u, lt, t, w }) => { const z = r2[2]; walk(hero, [0, .55, z + 8], [-7.5, .55, z + 1], clamp01(u / .35), lt); if (u > .35) face(hero, [-1, 0, -.15]); hero.face(u > .7 ? 'grin' : u > .3 ? 'wow' : 'cool');
        bigZ.visible = true; const ph = (t * .6) % 1; bigZ.position.set(-10, 9 + ph * 5, z); bigZ.material.opacity = Math.sin(ph * Math.PI); cam(w, [2, 5.5, z + 9], [1, 5.5, z + 7], [-9, 7, z], [-9, 7.5, z], u, 50); } },
    { w: 1.5, sfx: [['u0.0', 'whoosh', .7], ['u0.33', 'whoosh', .7], ['u0.66', 'whoosh', .7]], shot: ({ u, w }) => { hero.face('smug'); const z = r2[2]; hopChain(hero, [[-7.5, .55, z + 1], r2, r3, r4], u, 5); const p = hero.g.position; w.look([10, Math.max(r3[1], r4[1]) + 6, p.z + 16], [p.x, p.y + 2, p.z - 3], 55); } },
    { w: 1, shot: ({ u, lt, w }) => { hero.face('smug'); const a = [r4[0], r4[1], r4[2]]; hero.g.position.set(...a); hero.sit(); hero.g.position.y = r4[1] + .4; const dir = w.moon.position.clone().sub(V(a)).normalize(); face(hero, [dir.x, 0, dir.z]); cam(w, add(a, [6, 4, 8]), add(a, [4.5, 3.5, 6]), add(a, [0, 2.5, 0]), add(a, [0, 2.5, 0]), u, 50); } },
    { w: 1.8, shot: ({ u, w }) => { const a = r4; hero.g.position.set(...a); hero.sit(); hero.g.position.y = a[1] + .4; const dir = w.moon.position.clone().sub(V(a)).normalize(); face(hero, [dir.x, 0, dir.z]); hero.face('happy'); moonShot(w, hero, lerp(26, 18, u), 16); } },
    { w: 1, shot: ({ u, w }) => { const a = r4; hero.g.position.set(...a); hero.sit(); hero.g.position.y = a[1] + .4; face(hero, [1, 0, .2]); hero.face(u > .55 ? 'smug' : 'tired'); w.fill.intensity = 14; const hp = headPos(hero); cam(w, add(hp, [6.5, .2, 1.4]), add(hp, [5, .1, 1.1]), add(hp, [0, -.6, 0]), add(hp, [0, -.6, 0]), u, 40); } },
    { w: 1.3, shot: ({ u, w }) => { const a = r4; hero.g.position.set(...a); hero.sit(); hero.g.position.y = a[1] + .4; face(hero, [1, 0, .2]); hero.face('happy'); cam(w, add(a, [5, 4, 6]), add(a, [40, 70, 50]), add(a, [0, 2, 0]), add(a, [-10, 0, -40]), u, 55); } },
    { w: 1.5, shot: ({ u, t, w }) => { const a = r4; hero.g.position.set(...a); hero.sit(); hero.g.position.y = a[1] + .4; const ang = t * .08; w.look([a[0] + Math.sin(ang) * 70, 75, a[2] + Math.cos(ang) * 70], [a[0], 0, a[2] - 20], 55); } },
  ];
  return { world: w, beats, reset };
}

// ======================= S2 : L'obby de minuit =======================
function s2() {
  const w = new World(); w.night(DARK); w.ground(); w.street({ seed: 21, shop: false, litFrac: .08 });
  const s = w.scene; const hero = heroChar(); s.add(hero.g);
  const L = leftRoofs(w); const R0 = L[1].p;
  const pcols = ['#ff3b6b', '#ffc83d', '#3be38a', '#3bb8ff', '#ff1a1a', '#b35cff', '#3be38a', '#ff8a3d', '#3bb8ff', '#ffc83d', '#ff3b6b', '#b35cff', '#3be38a', '#ffd700'];
  const pts = pcols.map((c, i) => [Math.sin(i * .8) * 5, R0[1] + 4 + i * 2.4, R0[2] - 8 - i * 6.5]);
  const plats = pts.map((p, i) => { const gold = i === 13, red = i === 4; const c = pcols[i]; const m = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: red || gold ? .9 : .45 }); const g = new THREE.Group(); g.position.set(p[0], p[1] - .5, p[2]); mesh(new THREE.BoxGeometry(gold ? 7 : 5.2, 1, gold ? 7 : 5.2), m, 0, 0, 0, g); for (const a of [-1, 1]) for (const b of [-1, 1]) mesh(new THREE.CylinderGeometry(.5, .5, .3, 10), m, a * 1.3, .6, b * 1.3, g); const gl = glowSprite(red ? '255,40,40' : gold ? '255,215,80' : '160,160,255', gold ? 24 : 9, red || gold ? .8 : .35); g.add(gl); s.add(g); return g; });
  const flag = new THREE.Group(); mesh(new THREE.BoxGeometry(.3, 5, .3), new THREE.MeshLambertMaterial({ color: '#ddd' }), 0, 2.5, 0, flag); const flagM = new THREE.MeshLambertMaterial({ color: '#888', emissive: '#000' }); mesh(new THREE.BoxGeometry(2.4, 1.4, .15), flagM, 1.3, 4.2, 0, flag); flag.position.set(pts[6][0] + 1.8, pts[6][1], pts[6][2] - 1.5); s.add(flag);
  const debris = []; for (let i = 0; i < 10; i++) { const d = mesh(new THREE.BoxGeometry(.8, .8, .8), new THREE.MeshLambertMaterial({ color: i % 3 ? '#17171c' : '#7A4B2C' }), 0, 0, 0, s); d.visible = false; debris.push(d); }
  const path2 = [0, 1, 2, 3, 5].map(i => pts[i]);
  const showPlats = k => plats.forEach((p, i) => p.scale.setScalar(k(i)));
  const reset = () => { hero.reset(); hero.g.rotation.set(0, 0, 0); hero.g.visible = true; hero.g.scale.setScalar(1); debris.forEach(d => d.visible = false); showPlats(() => 1); flagM.color.set('#888'); flagM.emissive.set('#000'); w.fill.intensity = 7; };
  const follow = (w, side = 1, back = 14, up = 7, fov = 58) => { const p = hero.g.position; w.look([p.x + 7 * side, p.y + up, p.z + back], [p.x - 1 * side, p.y + 1, p.z - 12], fov); };
  const beats = [
    { music: 'amb', w: 1.2, shot: ({ t, u, w }) => { showPlats(() => 0); hero.g.visible = false; const a = t * .1; w.look([Math.sin(a) * 90, 70, -50 + Math.cos(a) * 90], [0, 0, -60], 55); } },
    { w: 1, shot: ({ u, w }) => { showPlats(() => 0); hero.g.visible = false; cam(w, [6, 3, -20], [6, 3.5, -40], [-14, 15, -28], [-14, 15, -48], u, 55, x => x); } },
    { w: 1.6, sfx: Array.from({ length: 14 }, (_, i) => [`u${(.08 + i * .055).toFixed(3)}`, 'pop', .8]), shot: ({ u, w }) => { showPlats(i => easeBack(clamp01((u - .08 - i * .055) / .08))); hero.g.visible = false; cam(w, [2, 4, R0[2] + 14], [1, 5, R0[2] + 10], [0, 26, R0[2] - 30], [0, 36, R0[2] - 45], u, 62); } },
    { w: 1, shot: ({ u, w }) => { hero.g.position.set(R0[0] + 2, R0[1], R0[2]); face(hero, [.3, 0, -1]); hero.head.rotation.x = -.35; hero.face('wow'); w.fill.intensity = 12; const hp = headPos(hero); cam(w, add(hp, [2, .5, -6]), add(hp, [1.4, .3, -4.5]), add(hp, [0, -.5, 0]), add(hp, [0, -.5, 0]), u, 45); } },
    { music: 'phonk', w: 1, sfx: [['u0.2', 'whoosh', 1]], shot: ({ u, w }) => { hero.face('cool'); hop(hero, [R0[0] + 2, R0[1], R0[2]], pts[0], (u - .2) / .7, 5); follow(w); } },
    { w: .9, sfx: [['u0.1', 'jump', .8]], shot: ({ u, w }) => { hero.face('cool'); hop(hero, pts[0], pts[1], (u - .1) / .6); follow(w); } },
    { w: 1, sfx: [['u0.0', 'jump', .8], ['u0.5', 'jump', .8]], shot: ({ u, w }) => { hero.face('smug'); if (u < .45) hop(hero, pts[1], pts[2], u / .45); else hop(hero, pts[2], pts[3], (u - .5) / .45); follow(w); } },
    { w: 1.1, shot: ({ u, w }) => { hero.face('happy'); hero.g.position.set(...pts[3]); face(hero, [0, 0, -1]); cam(w, add(pts[3], [4, 5, 9]), add(pts[3], [3, 4.5, 6]), pts[4], pts[4], u, 50); } },
    { w: 1, sfx: [['u0.0', 'jump', .8], ['u0.42', 'oof', 1], ['u0.42', 'boom', .8]], shot: ({ u, w }) => { hero.face('wow');
        if (u < .42) { hop(hero, pts[3], pts[4], u / .42); } else { hero.g.visible = false; const k = (u - .42) * 3; debris.forEach((d, i) => { d.visible = true; const a = i * .63; d.position.set(pts[4][0] + Math.cos(a) * k * 6, pts[4][1] + 1 + k * 8 - k * k * 6, pts[4][2] + Math.sin(a) * k * 6); d.rotation.set(k * 5 + i, k * 3, i); }); }
        cam(w, add(pts[3], [4, 5, 9]), add(pts[3], [4, 6, 10]), pts[4], pts[4], u, 50); const p = punch(u, .42, 1.2); return { shake: p.shake, zoom: p.zoom }; },
      hud: (g, { u }) => { flash(g, Math.max(0, .6 - Math.abs(u - .45) * 3), '255,40,40'); } },
    { w: .8, sfx: [['u0.1', 'sparkle', .8]], shot: ({ u, w }) => { hero.face('tired'); hero.g.position.set(...pts[0]); hero.g.scale.setScalar(easeBack(clamp01((u - .1) / .3))); face(hero, [0, 0, 1]); const hp = headPos(hero); cam(w, add(hp, [1, 1, 8]), add(hp, [.5, .5, 6]), add(hp, [0, -1.5, 0]), add(hp, [0, -1.5, 0]), u, 50); } },
    { w: 1.3, sfx: [0, 1, 2, 3].map(k => [`u${(k * .25).toFixed(2)}`, 'jump', .8]), shot: ({ u, w }) => { hero.face('cool'); hopChain(hero, path2, u, 4.5); follow(w, -1); } },
    { w: .9, sfx: [['u0.0', 'jump', .8], ['u0.55', 'ding', 1]], shot: ({ u, w }) => { hero.face('grin'); hop(hero, pts[5], pts[6], u / .5); if (u > .55) { flagM.color.set('#3be38a'); flagM.emissive.set('#3be38a'); } follow(w); }, hud: (g, { u }) => { if (u > .55) { pill(g, 'CHECKPOINT ✓', W / 2, 700, { size: 64, bg: '#22b35a' }); flash(g, Math.max(0, .5 - (u - .55) * 3), '60,255,140'); } } },
    { w: 1.4, sfx: [0, 1, 2, 3, 4, 5].map(k => [`u${(k / 6).toFixed(2)}`, 'jump', .6]), shot: ({ u, w }) => { hero.face('smug'); flagM.color.set('#3be38a'); hopChain(hero, pts.slice(6, 13), u, 4); const p = hero.g.position; w.look([p.x + lerp(9, 40, u), p.y + lerp(7, 25, u), p.z + lerp(15, 45, u)], [p.x, p.y - lerp(0, 10, u), p.z - 8], 58); } },
    { w: 1.3, sfx: [['u0.2', 'sparkle', 1]], shot: ({ u, t, w }) => { hero.face('wow'); hero.g.position.set(...pts[12]); face(hero, [0, 0, -1]); plats[13].rotation.y = t * .5; cam(w, add(pts[12], [5, 4, 10]), add(pts[12], [2, 3, 5]), pts[13], pts[13], u, 45); } },
    { w: 1.2, sfx: [['u0.0', 'jump', .8], ['u0.45', 'shine', 1]], shot: ({ u, t, w }) => { hero.face('happy'); hop(hero, pts[12], pts[13], u / .4, 5); plats[13].rotation.y = t * .5; follow(w, 1, 12, 5, 50); }, hud: (g, { u }) => { flash(g, clamp01((u - .45) / .3) - clamp01((u - .85) / .15), '255,240,190'); } },
    { w: 1.6, shot: ({ t, w }) => { hero.g.position.set(...pts[13]); hero.dance2(t); hero.face('grin'); const a = t * .1; w.look([Math.sin(a) * 90, 90, -50 + Math.cos(a) * 90], [0, 20, -60], 55); } },
  ];
  return { world: w, beats, reset };
}

// ======================= S3 : Deux lumières =======================
function s3() {
  const w = new World(); w.night({ ...DARK, fog: .004 }); w.ground(1400); const s = w.scene; const r = rng(42);
  const cell = 30, N = 2; const roadM = new THREE.MeshLambertMaterial({ color: '#15182a' });
  for (let k = -N - 1; k <= N; k++) { const c = k * cell + cell / 2; mesh(new THREE.BoxGeometry(9, .2, cell * (2 * N + 2)), roadM, c, .1, 0, s); mesh(new THREE.BoxGeometry(cell * (2 * N + 2), .21, 9), roadM, 0, .1, c, s); }
  let A, B; const lampsAt = [[-46, 49], [-20, 49], [9, 49], [19, 30], [19, 19], [49, -20], [49, -41], [41, 0]];
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) for (const [ox, oz] of [[-6.5, -6.5], [6.5, -6.5], [-6.5, 6.5], [6.5, 6.5]]) {
    if (i === 1 && j === 1) continue;
    const isA = i === -2 && j === 1 && ox > 0 && oz > 0, isB = i === 2 && j === -2 && ox < 0 && oz > 0;
    const h = isA || isB ? 25 : 10 + Math.floor(r() * 3) * 5;
    const hs = makeHouse({ w: 11, d: 11, h, seed: (i + 9) * 100 + (j + 9) * 10 + ox + oz, lit: isA, dome: r() > .8 });
    hs.position.set(i * cell + ox, 0, j * cell + oz); hs.rotation.y = oz > 0 ? 0 : Math.PI; s.add(hs);
    if (isA) A = hs; else if (isB) B = hs; else if (r() > .5) w.zzz.push(makeZzz(s, new THREE.Vector3(hs.position.x, h + 1.5, hs.position.z + (oz > 0 ? 5 : -5)), i * 7 + j, 2.2));
  }
  for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, d = 110 + r() * 140; const hs = makeHouse({ w: 12, d: 12, h: 10 + Math.floor(r() * 3) * 5, seed: 500 + i }); hs.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); hs.rotation.y = r() * 4; s.add(hs); }
  const lamps = lampsAt.map(([x, z]) => { const l = makeLamp(); l.position.set(x, 0, z); s.add(l); return l; });
  const bMat = new THREE.MeshBasicMaterial({ color: '#FFD27A' }); const bGlow = glowSprite('255,200,110', 9, .9); bGlow.position.set(B.position.x + 2.75, 7, B.position.z + 6); s.add(bGlow);
  const setB = on => { B.userData.wins.forEach(wn => wn.material = on ? bMat : M.winDark); bGlow.visible = on; };
  const aGlow = glowSprite('255,240,200', 7, 1); s.add(aGlow);
  const hero = heroChar(); const fr = friendChar(); s.add(hero.g); s.add(fr.g);
  const torch = mesh(new THREE.BoxGeometry(.35, .35, .9), new THREE.MeshLambertMaterial({ color: '#333' }), 0, 0, 0); hero.armR.hand.add(torch); torch.position.set(0, -.2, .3); const tGlow = glowSprite('255,250,220', 6, 1); hero.armR.hand.add(tGlow); tGlow.position.set(0, -.3, .9);
  const HA = [A.position.x + 2, 25, A.position.z + 1], HB = [B.position.x - 2, 25, B.position.z + 1]; for (let k = 0; k < 6; k++) { const p = makePalm(k * 5 + 3); p.position.set(22 + (k % 3) * 8, 0, 24 + Math.floor(k / 3) * 12); s.add(p); }
  const pathA = [[A.position.x, .3, A.position.z + 8.5], [A.position.x, .3, 45], [15, .3, 45], [15, .3, 18]];
  const pathB = [[B.position.x, .3, B.position.z + 8.5], [45, .3, -45], [45, .3, 15], [18, .3, 15]];
  const along = (pts, u) => { const L = []; let tot = 0; for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][2] - pts[i][2]); L.push(l); tot += l; } let d = clamp01(u) * tot; for (let i = 0; i < L.length; i++) { if (d <= L[i]) return { p: P3(pts[i], pts[i + 1], d / L[i]), dir: [pts[i + 1][0] - pts[i][0], 0, pts[i + 1][2] - pts[i][2]] }; d -= L[i]; } return { p: pts[pts.length - 1], dir: [0, 0, 1] }; };
  const trail = (pts, col) => { const ms = []; for (let k = 0; k <= 60; k++) { const { p } = along(pts, k / 60); const m = mesh(new THREE.BoxGeometry(1.6, .3, 1.6), new THREE.MeshBasicMaterial({ color: col }), p[0], .5, p[2], s); m.userData.k = k / 60; ms.push(m); } return ms; };
  const trA = trail(pathA, '#FFD27A'), trB = trail(pathB, '#b9a3ff');
  const showTr = k => [...trA, ...trB].forEach(m => m.visible = m.userData.k <= k);
  const blink = (lt, ts) => !ts.some(x => lt > x && lt < x + .22);
  const reset = () => { hero.reset(); fr.reset(); hero.g.rotation.set(0, 0, 0); fr.g.rotation.set(0, 0, 0); hero.g.visible = fr.g.visible = true; setB(true); tGlow.visible = false; torch.visible = false; showTr(0); aGlow.visible = false; w.fill.intensity = 7; };
  const onRoofs = () => { hero.g.position.set(...HA); face(hero, [B.position.x - HA[0], 0, B.position.z - HA[2]]); fr.g.position.set(...HB); face(fr, [HA[0] - HB[0], 0, HA[2] - HB[2]]); };
  const ots = (w, u, fov, back = 6) => { const hp = headPos(hero); const d = V([B.position.x - hp[0], 0, B.position.z - hp[2]]).normalize(); w.look([hp[0] - d.x * back + 1.2, hp[1] + 1.2, hp[2] - d.z * back], [B.position.x, 8, B.position.z], fov); };
  const pov = (w, fov) => { const hp = headPos(hero); const d = V([B.position.x - hp[0], 0, B.position.z - hp[2]]).normalize(); w.look([hp[0] + d.x * 1.5, hp[1], hp[2] + d.z * 1.5], [B.position.x, 9, B.position.z], fov); };
  const meet = [15, .3, 18], meetF = [18, .3, 15];
  const beats = [
    { music: 'amb', w: 1.3, shot: ({ t, u, w }) => { setB(false); onRoofs(); const a = t * .1 + 1; w.look([Math.sin(a) * 150, 110 - t * 4, Math.cos(a) * 150], [0, 0, 0], 50); } },
    { w: 1, shot: ({ u, w }) => { setB(false); onRoofs(); hero.face('tired'); w.fill.intensity = 12; const hp = headPos(hero); const d = V([B.position.x - hp[0], 0, B.position.z - hp[2]]).normalize(); cam(w, [hp[0] + d.x * 6 + 1, hp[1] + .3, hp[2] + d.z * 6 + 1], [hp[0] + d.x * 4.5 + .8, hp[1] + .2, hp[2] + d.z * 4.5 + .8], add(hp, [0, -.6, 0]), add(hp, [0, -.6, 0]), u, 42); } },
    { w: 1.1, sfx: [['u0.5', 'ding', .9]], shot: ({ u, w }) => { setB(u > .5); onRoofs(); ots(w, u, 30); } },
    { w: 1.2, shot: ({ u, w }) => { onRoofs(); pov(w, lerp(14, 7, ease(u))); } },
    { w: 1.1, sfx: [['u0.55', 'click', .8]], shot: ({ u, w }) => { onRoofs(); hero.face('smug'); torch.visible = true; hero.armR.rotation.x = lerp(0, -1.9, ease(clamp01(u / .4))); tGlow.visible = u > .55; w.fill.intensity = 10; const hp = headPos(hero); const d = V([B.position.x - hp[0], 0, B.position.z - hp[2]]).normalize(); cam(w, [hp[0] + d.x * 6 + 2, hp[1], hp[2] + d.z * 6], [hp[0] + d.x * 5 + 1.5, hp[1] - .2, hp[2] + d.z * 5], add(hp, [0, -1, 0]), add(hp, [0, -1, 0]), u, 48); } },
    { w: 1, sfx: [['u0.25', 'click', .9], ['u0.6', 'click', .9]], shot: ({ u, lt, b, w }) => { onRoofs(); torch.visible = true; hero.armR.rotation.x = -1.9; tGlow.visible = (u > .25 && u < .25 + .12) || (u > .6 && u < .72); aGlow.visible = tGlow.visible; aGlow.position.set(...headPos(hero)); ots(w, u, 34, 9); } },
    { w: 1.1, sfx: [['u0.3', 'blip', .9], ['u0.62', 'blip', .9]], shot: ({ u, w }) => { onRoofs(); setB(!((u > .3 && u < .42) || (u > .62 && u < .74))); pov(w, 7); } },
    { music: 'beat', w: 1.4, shot: ({ u, w }) => { hero.g.visible = fr.g.visible = false; showTr(ease(u)); cam(w, [-10, 150, 70], [0, 120, 55], [0, 0, 0], [5, 0, 5], u, 50); } },
    { w: 1.4, sfx: [['u0.0', 'steps', .7]], shot: ({ u, lt, w }) => { showTr(1); const { p, dir } = along(pathA, lerp(.35, .85, u)); hero.g.position.set(...p); face(hero, dir); hero.walk(lt * 9.5); hero.face('cool'); fr.g.visible = false; w.look([p[0] + 2 - dir[0] * .0, 4, p[2] + 9], [p[0], 3, p[2] - 10], 55); const d = V(dir).normalize(); w.look([p[0] - d.x * 11 + 2.5, 5, p[2] - d.z * 11], [p[0] + d.x * 15, 3.5, p[2] + d.z * 15], 55); } },
    { w: 1.3, sfx: [['u0.65', 'sparkle', .5]], shot: ({ u, lt, w }) => { showTr(0); fr.g.position.set(...meetF); face(fr, [-1, 0, .6]); fr.face('happy'); walk(hero, [15, .3, 32], meet, clamp01(u / .7), lt); hero.face(u > .7 ? 'happy' : 'cool'); if (u > .7) face(hero, [1, 0, -.6]); cam(w, [13.5, 6, 38], [14, 5.5, 31], [16, 4, 17], [16.5, 4, 16.5], u, 50); } },
    { w: 1.8, shot: ({ u, w }) => { const a = [15.5, .35, 17.5], b2 = [17.5, .35, 17.5]; hero.g.position.set(...a); fr.g.position.set(...b2); [hero, fr].forEach(c => { c.sit(); c.g.position.y = .4; }); const hp = new THREE.Vector3(16.5, 4.5, 17.5); const dir = w.moon.position.clone().sub(hp).normalize(); face(hero, [dir.x, 0, dir.z]); face(fr, [dir.x, 0, dir.z]); const dh = V([dir.x, 0, dir.z]).normalize(); const D = lerp(10, 7.5, u); w.look([hp.x - dh.x * D, hp.y + 1.5, hp.z - dh.z * D], [hp.x + dh.x * 30, hp.y + 12, hp.z + dh.z * 30], 50); } },
    { w: 1.3, shot: ({ t, u, w }) => { hero.g.visible = fr.g.visible = false; aGlow.visible = true; aGlow.position.set(A.position.x + 2.75, 7, A.position.z + 6.2); aGlow.material.opacity = .6 + .4 * Math.sin(t * 3); bGlow.material.opacity = .6 + .4 * Math.sin(t * 3 + 1); const a = t * .1; w.look([Math.sin(a) * 120, 90, Math.cos(a) * 120], [0, 0, 0], 50); } },
    { w: 1.3, shot: ({ u, w }) => { hero.g.visible = fr.g.visible = false; aGlow.visible = true; aGlow.position.set(A.position.x + 2.75, 7, A.position.z + 6.2); const tp = [A.position.x + 2.75, 7, A.position.z + 6]; cam(w, add(tp, [-10, 8, 40]), add(tp, [-2, 1, 12]), tp, tp, u, 45); } },
    { w: 1.5, shot: ({ t, w }) => { hero.g.visible = fr.g.visible = false; aGlow.visible = true; aGlow.position.set(A.position.x + 2.75, 7, A.position.z + 6.2); const a = t * .1; w.look([Math.sin(a) * 140, 100, Math.cos(a) * 140], [0, 0, 0], 50); } },
  ];
  return { world: w, beats, reset };
}

// ======================= S4 : Le blackout =======================
function s4() {
  const w = new World(); w.night(DARK); w.ground(); w.street({ seed: 33, shop: false, litFrac: .5 }); const s = w.scene;
  // tower
  const tz = -150, TH = 48; const tower = makeHouse({ w: 16, d: 16, h: TH, seed: 777 }); tower.position.set(0, 0, tz); s.add(tower);
  const steps = []; for (let i = 0; i < 14; i++) steps.push([lerp(0, 0, 0) + (i < 4 ? 0 : 0), .6, -60 - i * 5.5]);
  const spiral = []; for (let i = 0; i < 16; i++) { const a = Math.PI / 2 + i * (Math.PI / 2.6); spiral.push([Math.cos(a) * 11, 3 + i * 2.95, tz + Math.sin(a) * 11]); }
  spiral.push([0, TH + .2, tz]);
  const glowB = []; [...steps, ...spiral.slice(0, -1)].forEach((p, i) => { const g = new THREE.Group(); g.position.set(...p); mesh(new THREE.BoxGeometry(3.2, .6, 3.2), new THREE.MeshBasicMaterial({ color: '#3bd8ff' }), 0, -.3, 0, g); const gl = glowSprite('60,220,255', 7, .7); g.add(gl); s.add(g); g.userData.k = i; glowB.push(g); });
  // dawn sky + sun
  const dawn = new THREE.Mesh(new THREE.SphereGeometry(590, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, transparent: true, opacity: 0, depthWrite: false, map: canvasTex(16, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#0d1440'); gr.addColorStop(.35, '#3a3a8a'); gr.addColorStop(.47, '#ff8a5c'); gr.addColorStop(.5, '#ffd08a'); gr.addColorStop(1, '#2a1a20'); g.fillStyle = gr; g.fillRect(0, 0, 16, 512); }) })); s.add(dawn);
  const sun = new THREE.Mesh(new THREE.SphereGeometry(20, 24, 12), new THREE.MeshBasicMaterial({ color: '#ffd27a', fog: false })); s.add(sun); const sunH = glowSprite('255,180,90', 220, .8); sunH.material.fog = false; s.add(sunH);
  const hero = heroChar(); s.add(hero.g);
  const fogDark = new THREE.Color('#04050d'), fogDawn = new THREE.Color('#5a3a4a');
  const env = (lamps, moon, amb, dawnK) => { w.lamps.forEach((l, i) => l.setOn(typeof lamps === 'function' ? lamps(i) : lamps)); w.moon.material.opacity = moon; w.moon.material.transparent = true; w.halo.material.opacity = .6 * moon; w.hemi.intensity = amb + dawnK * 1.2; w.sun.intensity = .5 * amb / .55; dawn.material.opacity = dawnK; w.scene.fog.color.copy(fogDark).lerp(fogDawn, dawnK); w.scene.fog.density = lerp(.0075, .004, dawnK); w.hemi.color.set(dawnK > 0 ? '#ffc8a0' : '#7f8cff'); sun.position.set(0, lerp(-40, 35, dawnK), -480); sunH.position.copy(sun.position); sun.visible = sunH.visible = dawnK > 0; };
  const showGlow = k => glowB.forEach(g => g.visible = g.userData.k < k);
  const reset = () => { hero.reset(); hero.g.rotation.set(0, 0, 0); hero.g.visible = true; showGlow(0); env(1, 1, .55, 0); setLit(w, 1); w.fill.intensity = 6; };
  const nl = () => w.lamps.length;
  const beats = [
    { music: 'amb', w: 1.2, sfx: [['u0.0', 'steps', .6]], shot: ({ u, lt, w }) => { hero.face('cool'); walk(hero, [0, .55, 0], [0, .55, -20], u, lt); const p = hero.g.position; w.look([p.x + 2.5, 5.5, p.z + 12], [p.x - .5, 4, p.z - 20], 55); } },
    { w: 1.4, sfx: Array.from({ length: 6 }, (_, i) => [`u${(.15 + i * .13).toFixed(2)}`, 'click', .5]), shot: ({ u, w }) => { setLit(w, 1 - u * .8); hero.g.position.set(0, .55, -20); cam(w, [0, 70, 35], [0, 55, 15], [0, 0, -80], [0, 0, -90], u, 55, x => x); } },
    { w: 1.1, sfx: Array.from({ length: 8 }, (_, i) => [`u${(i * .1).toFixed(2)}`, 'click', .8]), shot: ({ u, w }) => { setLit(w, .2); env(i => (u * 10 > (nl() - 1 - i) * 8 / nl()) ? 0 : 1, 1, .55, 0); hero.g.position.set(0, .55, -20); face(hero, [0, 0, -1]); w.look([1.5, 4.5, -10], [0, 6, -90], 55); } },
    { w: .9, sfx: [['u0.2', 'click', .8], ['u0.4', 'click', .8], ['u0.6', 'click', .8]], shot: ({ u, w }) => { env(0, 1, .45, 0); setLit(w, .2 * (1 - u)); hero.g.position.set(0, .55, -20); cam(w, [6, 3, -26], [6, 3.4, -36], [-14, 14, -32], [-14, 14, -42], u, 55, x => x); } },
    { w: 1, sfx: [['u0.3', 'drone', .8]], shot: ({ u, w }) => { setLit(w, 0); env(0, 1 - ease(clamp01((u - .2) / .6)), lerp(.45, .25, u), 0); hero.g.position.set(0, .55, -20); hero.head.rotation.x = -.5; face(hero, [-.3, 0, -1]); w.look([2, 2.5, -14], [w.moon.position.x, w.moon.position.y, w.moon.position.z], 30); } },
    { w: 1.3, shot: ({ u, w }) => { setLit(w, 0); env(0, 0, .07, 0); hero.g.position.set(0, .55, -20); face(hero, [0, 0, 1]); hero.face('tired'); w.fill.intensity = 1.5; const hp = headPos(hero); cam(w, add(hp, [0, 1, 14]), add(hp, [0, .5, 9]), hp, hp, u, 45); } },
    { w: 1.3, sfx: [['u0.35', 'steps', 1], ['u0.6', 'steps', 1]], shot: ({ u, w }) => { setLit(w, 0); env(0, 0, .07, 0); hero.g.position.set(0, .55, -20); face(hero, [0, 0, 1]); hero.face(u > .4 ? 'wow' : 'tired'); hero.head.rotation.y = u > .4 ? Math.sin(u * 20) * .2 : 0; w.fill.intensity = 2.5; const hp = headPos(hero); cam(w, add(hp, [0, -.2, 5.5]), add(hp, [0, -.3, 4]), add(hp, [0, -.6, 0]), add(hp, [0, -.6, 0]), u, 40); } },
    { w: 1, sfx: [['u0.2', 'whoosh', .6]], shot: ({ u, w }) => { setLit(w, 0); env(0, 0, .09, 0); hero.g.position.set(0, .55, -20); hero.g.rotation.y = lerp(0, Math.PI, ease(clamp01(u / .35))); hero.face('wow'); w.fill.intensity = 2; w.look([.5, 5, -26], [0, 3, 30], 50); } },
    { music: 'phonk', w: 1, sfx: [['u0.0', 'steps', 1]], shot: ({ u, lt, w }) => { setLit(w, 0); env(0, 0, .1, 0); hero.face('wow'); walk(hero, [0, .55, -24], [0, .55, -48], u, lt, 16); const p = hero.g.position; w.fill.intensity = 3; w.look([p.x + 2, 4, p.z + 9], [p.x, 3, p.z - 20], 60); return { shake: 6 }; } },
    { w: 1.3, sfx: [['u0.1', 'pop', .8], ['u0.35', 'pop', .8], ['u0.55', 'pop', .8], ['u0.75', 'pop', .8]], shot: ({ u, w }) => { setLit(w, 0); env(0, 0, .1, 0); showGlow(1 + Math.floor(u * 15)); hero.g.position.set(0, .55, -52); face(hero, [0, 0, -1]); hero.face('wow'); w.fill.intensity = 3; cam(w, [3, 5, -40], [2, 5.5, -44], [0, 1, -80], [0, 2, -100], u, 55); } },
    { w: 1.7, sfx: Array.from({ length: 6 }, (_, i) => [`u${(i / 6).toFixed(2)}`, 'jump', .6]), shot: ({ u, lt, t, w }) => { setLit(w, 0); env(0, 0, .1, 0); showGlow(99); hero.face('cool');
        if (u < .25) walk(hero, [0, .55, -52], [0, .55, tz + 14], u / .25, lt, 16); else hopChain(hero, [[0, .55, tz + 14], ...spiral], (u - .25) / .75, 3);
        const p = hero.g.position; const a = t * .5; w.look([p.x + Math.sin(a) * 22, p.y + 8, p.z + Math.cos(a) * 22 + 8], [p.x, p.y, p.z], 58); } },
    { w: 1, shot: ({ u, w }) => { setLit(w, 0); env(0, 0, .12, 0); showGlow(99); const top = spiral[spiral.length - 1]; hero.g.position.set(...top); face(hero, [0, 0, -1]); cam(w, add(top, [3, 4, 12]), add(top, [2, 3.5, 9]), add(top, [0, 2, -100]), add(top, [0, 2, -100]), u, 50); } },
    { music: 'dawn', w: 1.8, sfx: [['u0.0', 'shine', .8]], shot: ({ u, w }) => { setLit(w, 0); const k = ease(clamp01(u * 1.1)); env(0, 0, .12 + k * .3, k); showGlow(99); const top = spiral[spiral.length - 1]; hero.g.position.set(...top); face(hero, [0, 0, -1]); cam(w, add(top, [3, 4, 12]), add(top, [6, 6, 16]), add(top, [0, 2, -100]), add(top, [0, 8, -100]), u, 50); } },
    { w: 1.3, sfx: [['u0.45', 'yawn', .8]], shot: ({ u, w }) => { env(0, 0, .42, 1); showGlow(99); const top = spiral[spiral.length - 1]; hero.g.position.set(...top); face(hero, [.4, 0, 1]); hero.face(u > .45 && u < .8 ? 'wow' : 'tired'); hero.armL.rotation.z = u > .45 && u < .8 ? -2.6 : 0; w.fill.intensity = 8; const hp = headPos(hero); cam(w, add(hp, [2, 0, 6]), add(hp, [1.4, -.1, 4.4]), add(hp, [0, -.6, 0]), add(hp, [0, -.6, 0]), u, 42); } },
    { w: 1.4, shot: ({ t, w }) => { env(0, 0, .42, 1); showGlow(99); const top = spiral[spiral.length - 1]; hero.g.position.set(...top); hero.sit(); hero.g.position.y = top[1] + .4; face(hero, [0, 0, -1]); const a = t * .1; w.look([Math.sin(a) * 60, 80, tz + 40 + Math.cos(a) * 60], [0, TH, tz], 55); } },
  ];
  return { world: w, beats, reset };
}

// ======================= S5 : La fête =======================
function s5() {
  const w = new World(); w.night(DARK); w.ground(); w.street({ seed: 11, partyZ: -60, shop: false }); const s = w.scene;
  const ph = w.party; const H0 = ph.userData.h;
  const R = rightRoofs(w).reduce((b, x) => Math.abs(x.p[2] - ph.position.z) < Math.abs(b.p[2] - ph.position.z) ? x : b); const RP = R.p;
  const cols = ['#ff4d8d', '#ffc83d', '#7cff6b', '#b35cff', '#ff8a3d'], skins = ['#F2C9A0', '#C98E62', '#8D5A3B', '#E0B08A', '#5a3520'];
  const mk = i => new Char({ shirt: cols[i], pants: '#222', face: 'grin', logo: false, hair: ['#111', '#6b3b1b', '#e0b040', '#111', '#3b1b6b'][i], skin: skins[i] });
  const dancers = cols.map((_, i) => { const c = mk(i); c.g.position.set(-ph.userData.w / 2 + 2 + i * (ph.userData.w - 4) / 4, H0, (i % 2) * 2.5 - 1.2); ph.add(c.g); return c; });
  const guests = cols.map((_, i) => { const c = mk(i); const a = i / 5 * Math.PI * 2; c.g.position.set(RP[0] + Math.cos(a) * 3.5, RP[1], RP[2] + Math.sin(a) * 3.5); s.add(c.g); return c; });
  const lights = [0, 1].map(i => { const l = new THREE.PointLight('#ff00aa', 120, 40, 1); l.position.set(-4 + i * 8, H0 + 5, 8); ph.add(l); return l; });
  const glows = [0, 1, 2].map(i => { const g = glowSprite('255,80,200', 22, .6); g.position.set(-5 + i * 5, H0 + 4, 4); ph.add(g); return g; });
  const bangs = dancers.map(() => { const b = textSprite('!', { size: 3, color: C.yellow, stroke: '#000' }); s.add(b); return b; });
  const hero = heroChar(); s.add(hero.g); const hp0 = hero.headphones(); const neon = glowSprite('140,90,255', 16, .0); s.add(neon);
  const toParty = [ph.position.x - RP[0], 0, ph.position.z - RP[2]];
  const reset = (t) => { hero.reset(); hero.g.position.set(...RP); face(hero, toParty); hp0.visible = true; hp0.scale.setScalar(1); neon.material.opacity = 0; guests.forEach(g => g.g.visible = false); bangs.forEach(b => b.scale.set(0, 0, 1)); w.fill.intensity = 7;
    const hue = (t * .9) % 1; M.party.color.setHSL(hue, 1, .6); lights.forEach((l, i) => { l.color.setHSL((hue + i * .5) % 1, 1, .55); l.intensity = 120; }); glows.forEach((g, i) => g.material.color.setHSL((hue + i * .33) % 1, 1, .6));
    dancers.forEach((d, i) => { d.g.visible = true; d.reset(); d.dance(t + i * .3, 1 + i * .07); d.g.rotation.y = 0; d.face('grin'); }); };
  const stare = (k, t) => dancers.forEach((d, i) => { d.reset(); d.g.rotation.y = lerp(0, -Math.PI / 2 + .2, ease(k)); d.face('wow'); const wp = new THREE.Vector3(); d.head.getWorldPosition(wp); bangs[i].position.set(wp.x, wp.y + 4, wp.z); const s2 = easeBack(clamp01(k * 2 - i * .1)) * 3; bangs[i].scale.set(s2, s2, 1); });
  const closeHero = (w, u, side = 1, dist = 6) => { w.fill.intensity = 12; const hp = headPos(hero); const d = V(toParty).normalize(); cam(w, [hp[0] + d.x * dist + 1.5 * side, hp[1] + .3, hp[2] + d.z * dist + 1.5], [hp[0] + d.x * (dist - 1.5) + 1.2 * side, hp[1] + .2, hp[2] + d.z * (dist - 1.5) + 1.2], add(hp, [0, -.6, 0]), add(hp, [0, -.6, 0]), u, 42); };
  const ots = (w, u, fov = 40) => { const hp = headPos(hero); const d = V(toParty).normalize(); w.look([hp[0] - d.x * 7 + 1.5, hp[1] + 1.5, hp[2] - d.z * 7 + 2], [ph.position.x, H0 + 2, ph.position.z], fov); };
  const beats = [
    { music: 'party', w: 1.3, shot: ({ u, w }) => { hp0.visible = false; const pp = ph.position; cam(w, [pp.x + 30, H0 + 14, pp.z + 30], [pp.x + 18, H0 + 4, pp.z + 16], [pp.x, H0 + 2, pp.z], [pp.x + 2, H0 + 3, pp.z], u, 50); } },
    { w: 1.2, shot: ({ u, w }) => { hp0.visible = false; hero.face('tired'); ots(w, u, lerp(50, 38, u)); } },
    { w: 1, shot: ({ u, w }) => { hp0.visible = false; hero.face('tired'); hero.head.rotation.x = .25; closeHero(w, u); } },
    { w: 1.2, sfx: [['u0.5', 'pop', 1]], shot: ({ u, w }) => { hp0.scale.setScalar(easeBack(clamp01((u - .5) / .25))); hero.face(u > .5 ? 'smug' : 'tired'); closeHero(w, u, -1); } },
    { music: 'hero', w: 1.2, sfx: [['u0.05', 'click', .8]], shot: ({ t, u, w }) => { hero.face('cool'); hero.head.rotation.x = Math.sin(t * 9) * .15; neon.material.opacity = .8; neon.position.set(...add(RP, [0, 3.5, 0])); neon.material.color.setHSL((t * .5) % 1, 1, .6); const a = t * .5; w.look([RP[0] + Math.sin(a) * 10, RP[1] + 5, RP[2] + Math.cos(a) * 10], add(RP, [0, 3.5, 0]), 50); } },
    { w: 1.2, shot: ({ t, u, w }) => { hero.face('happy'); hero.head.rotation.x = Math.sin(t * 9) * .18; hero.body.rotation.y = Math.sin(t * 4.5) * .3; neon.material.opacity = .8; neon.position.set(...add(RP, [0, 3.5, 0])); const a = -t * .4; w.look([RP[0] + Math.sin(a) * 12, RP[1] + 7, RP[2] + Math.cos(a) * 12], add(RP, [0, 3, 0]), 50); } },
    { w: 1.4, shot: ({ t, u, w }) => { hero.face('grin'); hero.dance2(t); neon.material.opacity = .9; neon.position.set(...add(RP, [0, 3.5, 0])); neon.material.color.setHSL((t * .7) % 1, 1, .6); cam(w, add(RP, [10, 4, 12]), add(RP, [7, 5, 9]), add(RP, [0, 3, 0]), add(RP, [0, 3, 0]), u, 50); } },
    { w: 1.5, shot: ({ t, u, w }) => { hero.face('grin'); hero.dance2(t); neon.material.opacity = .5; const dir = w.moon.position.clone().sub(V(RP)).normalize(); face(hero, [dir.x, 0, dir.z]); moonShot(w, hero, lerp(26, 19, u), 16); } },
    { music: 'none', w: 1, sfx: [['u0.0', 'scratch', 1]], shot: ({ u, w }) => { hero.face('wow'); hero.dance2(.3); hero.body.position.y = .3; closeHero(w, u); } },
    { w: 1.3, sfx: [['u0.3', 'sting', .9]], shot: ({ u, t, w }) => { stare(clamp01(u * 2.5), t); lights.forEach(l => l.intensity = 30); hero.face('wow'); ots(w, u, 34); } },
    { w: 1.1, shot: ({ u, t, w }) => { stare(1, t); hero.face('tired'); hero.head.rotation.x = .35; hero.armL.rotation.x = -2.4; hero.armR.rotation.x = -2.4; hero.armL.rotation.z = .4; hero.armR.rotation.z = -.4; closeHero(w, u, -1, 5); } },
    { music: 'hero', w: 1.3, sfx: [['u0.4', 'sparkle', .6]], shot: ({ u, t, w }) => { stare(1, t); lights.forEach(l => l.intensity = 120); bangs.forEach(b => b.scale.set(0, 0, 1)); dancers[2].reset(); dancers[2].g.rotation.y = -Math.PI / 2 + .2; dancers[2].face('grin'); if (u > .35) dancers[2].dance2(t); hero.face(u > .5 ? 'happy' : 'wow'); const pp = ph.position; w.look([pp.x + 16, H0 + 6, pp.z + 4], [pp.x, H0 + 3, pp.z], 45); } },
    { w: 1.3, shot: ({ u, t, w }) => { bangs.forEach(b => b.scale.set(0, 0, 1)); dancers.forEach((d, i) => { d.reset(); d.g.rotation.y = -Math.PI / 2 + .2; d.face('grin'); if (u > i * .12) d.dance2(t + i * .2); }); hero.dance2(t); hero.face('grin'); if (u < .5) { const pp = ph.position; w.look([pp.x + 16, H0 + 6, pp.z + 4], [pp.x, H0 + 3, pp.z], 45); } else ots(w, u, 48); } },
    { w: 1.6, sfx: [['u0.0', 'boom', .8]], shot: ({ u, t, w }) => { dancers.forEach(d => d.g.visible = false); guests.forEach((g, i) => { g.g.visible = true; g.reset(); g.dance2(t + i * .25); g.face('grin'); face(g, [RP[0] - g.g.position.x, 0, RP[2] - g.g.position.z]); }); hero.dance2(t); hero.face('grin'); neon.material.opacity = .9; neon.position.set(...add(RP, [0, 3.5, 0])); neon.material.color.setHSL((t * .7) % 1, 1, .6); cam(w, add(RP, [10, 5, 12]), add(RP, [30, 40, 40]), add(RP, [0, 3, 0]), add(RP, [0, 0, 0]), u, 52); }, hud: (g, { u }) => confettiDraw(g, u * 2) },
    { w: 1.5, shot: ({ u, t, w }) => { dancers.forEach(d => d.g.visible = false); guests.forEach((g, i) => { g.g.visible = true; g.reset(); g.dance2(t + i * .25); g.face('grin'); }); hero.dance2(t); hero.face('grin'); const a = t * .2; w.look([RP[0] + Math.sin(a) * 40, 45, RP[2] + Math.cos(a) * 40], add(RP, [0, 0, 0]), 52); } },
  ];
  return { world: w, beats, reset };
}

export const STORIES = { s1: () => story('s1', s1), s2: () => story('s2', s2), s3: () => story('s3', s3), s4: () => story('s4', s4), s5: () => story('s5', s5) };
