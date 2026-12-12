import * as THREE from 'three';
export { THREE };
export const W = 1080, H = 1920;
export const C = { cyan: '#16B4C3', cyan2: '#22C7D6', yellow: '#FFC83D', navy: '#2A2391', dark: '#0F2A33', cream: '#FBF7EF', blue: '#1E5BA8' };

// ---------- math helpers ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
export const easeBack = x => { x = clamp(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const lerp = (a, b, u) => a + (b - a) * u;
export function lerpV(a, b, u) { return Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u); }
export function kf(t, keys, e = ease) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0, ef] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) return lerpV(v0, v1, (ef || e)((t - t0) / (t1 - t0)));
  }
  return keys[keys.length - 1][1];
}
export function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- texture helpers ----------
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const lam = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });
const basic = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
export function mesh(geo, mat, x = 0, y = 0, z = 0, parent) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; if (parent) parent.add(m); return m; }

export function glowTex(color = '255,210,120') {
  return canvasTex(128, 128, (g, w, h) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, `rgba(${color},1)`); r.addColorStop(.25, `rgba(${color},.45)`); r.addColorStop(1, `rgba(${color},0)`);
    g.fillStyle = r; g.fillRect(0, 0, w, h);
  });
}
export function glowSprite(color, size, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(color), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity }));
  s.scale.set(size, size, 1); return s;
}
export function textSprite(text, { size = 2, color = '#fff', stroke = '#000', font = 'Lilita', w = 512, h = 256, px = 180 } = {}) {
  const tex = canvasTex(w, h, (g) => {
    g.font = `${px}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = px * .14; g.strokeStyle = stroke; g.strokeText(text, w / 2, h / 2 + px * .05);
    g.fillStyle = color; g.fillText(text, w / 2, h / 2 + px * .05);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  s.scale.set(size * w / h, size, 1); return s;
}

// ---------- faces ----------
const faceCache = {};
export function faceMat(kind, skin) {
  const key = kind + skin; if (faceCache[key]) return faceCache[key];
  const tex = canvasTex(256, 256, (g) => {
    g.fillStyle = skin; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#1a1010'; g.strokeStyle = '#1a1010'; g.lineCap = 'round'; g.lineWidth = 12;
    const blush = () => { g.fillStyle = 'rgba(255,110,120,.45)'; g.beginPath(); g.ellipse(58, 150, 20, 11, 0, 0, 7); g.ellipse(198, 150, 20, 11, 0, 0, 7); g.fill(); g.fillStyle = '#1a1010'; };
    const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    if (kind === 'happy') { rr(76, 82, 24, 46, 12); rr(156, 82, 24, 46, 12); g.fillStyle = '#fff'; g.fillRect(82, 88, 8, 10); g.fillRect(162, 88, 8, 10); g.fillStyle = '#1a1010'; g.beginPath(); g.arc(128, 150, 38, .15 * Math.PI, .85 * Math.PI); g.stroke(); blush(); }
    if (kind === 'sleep') { g.beginPath(); g.arc(88, 104, 18, .1 * Math.PI, .9 * Math.PI); g.stroke(); g.beginPath(); g.arc(168, 104, 18, .1 * Math.PI, .9 * Math.PI); g.stroke(); g.beginPath(); g.ellipse(128, 170, 12, 9, 0, 0, 7); g.fill(); blush(); }
    if (kind === 'wow') { g.fillStyle = '#fff'; g.beginPath(); g.arc(88, 100, 30, 0, 7); g.arc(168, 100, 30, 0, 7); g.fill(); g.fillStyle = '#1a1010'; g.beginPath(); g.arc(88, 104, 16, 0, 7); g.arc(168, 104, 16, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(94, 96, 6, 0, 7); g.arc(174, 96, 6, 0, 7); g.fill(); g.fillStyle = '#5a1a1a'; g.beginPath(); g.ellipse(128, 178, 18, 22, 0, 0, 7); g.fill(); blush(); }
    if (kind === 'cool') { g.fillStyle = '#0b0b0f'; rr(48, 78, 76, 46, 14); rr(132, 78, 76, 46, 14); g.fillRect(110, 86, 36, 10); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(60, 86); g.lineTo(78, 86); g.lineTo(62, 112); g.lineTo(54, 112); g.fill(); g.beginPath(); g.moveTo(144, 86); g.lineTo(162, 86); g.lineTo(146, 112); g.lineTo(138, 112); g.fill(); g.strokeStyle = '#1a1010'; g.beginPath(); g.moveTo(98, 168); g.quadraticCurveTo(140, 182, 166, 156); g.stroke(); }
    if (kind === 'smug') { rr(70, 100, 36, 16, 8); rr(150, 100, 36, 16, 8); g.lineWidth = 8; g.beginPath(); g.moveTo(66, 88); g.lineTo(108, 94); g.moveTo(148, 94); g.lineTo(190, 86); g.stroke(); g.lineWidth = 12; g.beginPath(); g.moveTo(100, 166); g.quadraticCurveTo(140, 180, 168, 150); g.stroke(); blush(); }
    if (kind === 'grin') { rr(76, 82, 24, 46, 12); rr(156, 82, 24, 46, 12); g.fillStyle = '#5a1a1a'; g.beginPath(); g.moveTo(84, 148); g.quadraticCurveTo(128, 214, 172, 148); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(96, 148, 64, 12); blush(); }
    if (kind === 'tired') { g.lineWidth = 10; g.beginPath(); g.moveTo(68, 104); g.lineTo(108, 104); g.moveTo(148, 104); g.lineTo(188, 104); g.stroke(); g.strokeStyle = 'rgba(80,60,120,.5)'; g.beginPath(); g.moveTo(70, 122); g.lineTo(106, 122); g.moveTo(150, 122); g.lineTo(186, 122); g.stroke(); g.strokeStyle = '#1a1010'; g.beginPath(); g.moveTo(108, 172); g.lineTo(148, 172); g.stroke(); }
  });
  return (faceCache[key] = lam('#fff', { map: tex }));
}

// ---------- blocky character ----------
export class Char {
  constructor({ skin = '#F2C9A0', shirt = C.cyan, pants = C.navy, hair = '#2b1a10', shoes = '#f4f4f4', face = 'happy', logo = true, cap = null } = {}) {
    this.skin = skin; this.g = new THREE.Group(); this.body = new THREE.Group(); this.g.add(this.body);
    const P = lam(pants), S = lam(shirt), K = lam(skin), SH = lam(shoes), HR = lam(hair);
    const mkLeg = x => { const p = new THREE.Group(); p.position.set(x, 2, 0); mesh(box(.98, 1.7, 1), P, 0, -.85, 0, p); mesh(box(1.02, .34, 1.12), SH, 0, -1.83, .05, p); this.body.add(p); return p; };
    this.legL = mkLeg(-.5); this.legR = mkLeg(.5);
    const torsoMats = [S, S, S, S, S, S];
    if (logo) torsoMats[4] = lam('#fff', { map: canvasTex(256, 256, (g) => { g.fillStyle = shirt; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 200, 256, 56); g.fillStyle = '#FFC83D'; g.strokeStyle = '#1a1a1a'; g.lineWidth = 6; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 26 : 62; g.lineTo(128 + Math.cos(a) * r, 122 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); }) });
    this.torso = mesh(box(2, 2, 1), torsoMats, 0, 3, 0, this.body);
    const mkArm = x => { const p = new THREE.Group(); p.position.set(x, 3.85, 0); mesh(box(.96, 1.2, .96), S, 0, -.5, 0, p); mesh(box(.9, .8, .9), K, 0, -1.5, 0, p); const hand = new THREE.Group(); hand.position.set(0, -1.9, 0); p.add(hand); p.hand = hand; this.body.add(p); return p; };
    this.armL = mkArm(-1.5); this.armR = mkArm(1.5);
    this.head = new THREE.Group(); this.head.position.set(0, 4, 0); this.body.add(this.head);
    this.headMats = [K, K, K, K, faceMat(face, skin), K];
    this.headMesh = mesh(box(1.3, 1.3, 1.3), this.headMats, 0, .7, 0, this.head);
    mesh(box(1.42, .42, 1.42), HR, 0, 1.42, -.02, this.head); mesh(box(1.42, 1.0, .3), HR, 0, 1.0, -.62, this.head);
    if (cap) { mesh(box(1.48, .36, 1.48), lam(cap), 0, 1.55, 0, this.head); mesh(box(1.4, .12, .8), lam(cap), 0, 1.4, .95, this.head); }
    this.held = null;
  }
  face(kind) { this.headMats[4] = faceMat(kind, this.skin); this.headMesh.material = this.headMats; }
  reset() { for (const p of [this.legL, this.legR, this.armL, this.armR, this.head]) p.rotation.set(0, 0, 0); this.body.position.set(0, 0, 0); this.body.rotation.set(0, 0, 0); }
  walk(ph, amt = 1) {
    const s = Math.sin(ph) * amt;
    this.legL.rotation.x = s * .75; this.legR.rotation.x = -s * .75;
    this.armL.rotation.x = -s * .7; if (!this.held) this.armR.rotation.x = s * .7;
    this.body.position.y = Math.abs(Math.cos(ph)) * .18 * amt;
  }
  hold(obj) { this.held = obj; this.armR.hand.add(obj); obj.position.set(0, -.3, .45); obj.rotation.set(0, 0, 0); }
  holdPose(u = 1) { this.armR.rotation.x = lerp(this.armR.rotation.x, -1.25, u); this.armR.rotation.z = lerp(0, .25, u); }
  sipPose(u) { this.armR.rotation.x = lerp(-1.25, -2.35, u); this.armR.rotation.z = lerp(.25, .62, u); this.head.rotation.x = lerp(0, -.12, u); }
  sit() { this.legL.rotation.x = this.legR.rotation.x = -Math.PI / 2; this.body.position.y = -.2; }
  dance2(t) { const s = Math.sin(t * 11), c = Math.cos(t * 5.5); this.armL.rotation.z = -1.2 - s * 1.1; this.armR.rotation.z = 1.2 - s * 1.1; this.armL.rotation.x = c * .8; this.armR.rotation.x = -c * .8; this.legL.rotation.x = Math.max(0, s) * -1.1; this.legR.rotation.x = Math.max(0, -s) * -1.1; this.body.position.y = Math.abs(s) * .7; this.body.rotation.z = c * .25; this.head.rotation.z = -c * .3; }
  headphones() { const m = lam('#f2f2f2'), n = lam('#7c5cff'); this.hp = new THREE.Group(); mesh(box(1.6, .2, .3), m, 0, 1.6, 0, this.hp); mesh(box(.25, .8, .7), n, -.75, .75, 0, this.hp); mesh(box(.25, .8, .7), n, .75, .75, 0, this.hp); this.head.add(this.hp); return this.hp; }
  dance(t, k = 1) { const s = Math.sin(t * 8 * k); this.armL.rotation.z = -1.8 - s * .5; this.armR.rotation.z = 1.8 + s * .5; this.body.position.y = Math.abs(s) * .5; this.body.rotation.y = Math.sin(t * 4 * k) * .4; this.legL.rotation.z = -.2; this.legR.rotation.z = .2; }
}

// ---------- props ----------
const CUP = { milk: '#C8946A', fruit: '#F28C38', berry: '#D94A7B', mojito: '#8FD16A', frappe: '#7B4A2E', taro: '#A989D8', lotus: '#C27A3E' };
export function makeCup(kind = 'milk', s = 1) {
  const g = new THREE.Group();
  const col = CUP[kind] || kind;
  const tex = canvasTex(512, 256, (c) => {
    c.fillStyle = col; c.fillRect(0, 0, 512, 256);
    c.fillStyle = '#1b0f08'; for (let i = 0; i < 70; i++) { c.beginPath(); c.arc((i * 37) % 512, 200 + ((i * 13) % 50), 13, 0, 7); c.fill(); }
    c.fillStyle = '#fff'; c.fillRect(0, 70, 512, 70);
    c.fillStyle = '#ff4d8d'; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(i * 32, 140); c.lineTo(i * 32 + 16, 70); c.lineTo(i * 32 + 32, 140); c.fill(); }
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.5, .4, 1.3, 20), lam('#fff', { map: tex })); body.castShadow = true; g.add(body);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(.5, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), kind === 'frappe' || kind === 'lotus' ? lam('#fff8ee') : lam('#e9f6ff', { transparent: true, opacity: .55 }));
  lid.position.y = .65; g.add(lid);
  if (kind === 'frappe' || kind === 'lotus') { const crumb = mesh(box(.3, .08, .3), lam('#b5732f'), .05, 1.12, 0, g); crumb.rotation.y = .5; }
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 1.5, 8), lam(C.cyan2)); straw.position.set(.12, 1.15, 0); straw.rotation.z = -.18; g.add(straw);
  g.scale.setScalar(s); return g;
}

export function makePalm(seed = 1) {
  const r = rng(seed), g = new THREE.Group(); const tm = lam('#7a5233'), lm = lam('#2f8f4e'), lm2 = lam('#3daa5c');
  let x = 0, z = 0; const n = 6;
  for (let i = 0; i < n; i++) { mesh(box(.75 - i * .04, 1.4, .75 - i * .04), i % 2 ? tm : lam('#8a6040'), x, .7 + i * 1.35, z, g); x += (r() - .5) * .25; z += (r() - .5) * .25; }
  const top = new THREE.Group(); top.position.set(x, n * 1.35 + .2, z); g.add(top);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + r(); const leaf = new THREE.Group(); leaf.rotation.y = a; top.add(leaf); const l1 = mesh(box(.7, .18, 3), i % 2 ? lm : lm2, 0, 0, 1.5, leaf); l1.rotation.x = .35; const l2 = mesh(box(.55, .16, 2), i % 2 ? lm : lm2, 0, -.9, 3.6, leaf); l2.rotation.x = .8; }
  for (let i = 0; i < 3; i++) mesh(box(.4, .4, .4), lam('#5b3a1c'), Math.cos(i * 2) * .4, -.3, Math.sin(i * 2) * .4, top);
  return g;
}

export function makeLamp() {
  const g = new THREE.Group(); const m = lam('#2a2f44');
  mesh(box(.35, 9, .35), m, 0, 4.5, 0, g); mesh(box(2.4, .3, .3), m, 1.1, 9, 0, g);
  mesh(box(.9, .35, .6), basic('#FFE1A0').clone(), 2.1, 8.75, 0, g);
  const gl = glowSprite('255,214,140', 7, .9); gl.position.set(2.1, 8.6, 0); g.add(gl);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(4.5, 28), new THREE.MeshBasicMaterial({ map: glowTex('255,200,120'), transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(2.1, .33, 0); g.add(pool);
  g.userData = { gl, pool, bulb: g.children[2] };
  g.setOn = (k) => { g.userData.gl.material.opacity = .9 * k; g.userData.pool.material.opacity = .5 * k; g.userData.bulb.material.color.setScalar(.15 + .85 * k); };
  return g;
}

// windows
export const M = {};
function mats() {
  if (M.wall) return;
  M.wall = lam('#E9E4DA'); M.wall2 = lam('#DCD6CB'); M.blue = lam(C.blue); M.blue2 = lam('#2C74C9');
  M.winDark = lam('#151a33'); M.winLit = basic('#FFD27A'); M.party = basic('#ff00aa');
  M.road = lam('#22273a'); M.walk = lam('#4a5068'); M.ground = lam('#1a1f30'); M.line = basic('#d8d8c8');
}
export function makeHouse({ w = 12, d = 10, h = 12, seed = 1, lit = false, party = false, dome = false }) {
  mats(); const r = rng(seed); const g = new THREE.Group();
  mesh(box(w, h, d), r() > .5 ? M.wall : M.wall2, 0, h / 2, 0, g);
  // parapet
  mesh(box(w + .3, .7, .4), M.wall, 0, h + .35, d / 2 - .2, g); mesh(box(w + .3, .7, .4), M.wall, 0, h + .35, -d / 2 + .2, g);
  mesh(box(.4, .7, d), M.wall, w / 2 - .2 + .15, h + .35, 0, g); mesh(box(.4, .7, d), M.wall, -w / 2 + .2 - .15, h + .35, 0, g);
  if (dome) { const dm = new THREE.Mesh(new THREE.SphereGeometry(2.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.wall); dm.position.set(w * .2, h, -d * .1); g.add(dm); }
  // door (arched feel)
  const doorX = (r() - .5) * (w - 5);
  mesh(box(2.4, 4.4, .3), M.blue, doorX, 2.2, d / 2 + .1, g);
  mesh(box(3, .4, .5), M.wall2, doorX, 4.6, d / 2 + .2, g);
  const wins = []; const floors = Math.max(1, Math.floor((h - 3) / 5));
  for (let f = 0; f < floors; f++) {
    const y = 7 + f * 5; if (y > h - 1.5) break;
    for (const wx of [-w / 4, w / 4]) {
      const isLit = lit === true || (lit === 'one' && f === 0 && wx > 0);
      const win = mesh(box(1.8, 2.4, .15), party ? M.party : (isLit ? M.winLit : M.winDark), wx, y, d / 2 + .05, g);
      mesh(box(.6, 2.6, .25), M.blue2, wx - 1.25, y, d / 2 + .12, g); mesh(box(.6, 2.6, .25), M.blue2, wx + 1.25, y, d / 2 + .12, g);
      mesh(box(2.6, .25, .6), M.wall2, wx, y - 1.35, d / 2 + .25, g);
      wins.push(win);
      if (isLit) { const gl = glowSprite('255,200,110', 6, .8); gl.position.set(wx, y, d / 2 + .5); g.add(gl); }
    }
  }
  g.userData = { w, d, h, wins, top: new THREE.Vector3(0, h + 1.5, d / 2) };
  return g;
}

// sign texture
export function signTex(text = 'ÉPICERIE', bg = '#22a95e') {
  return canvasTex(1024, 256, (g, w, h) => {
    g.fillStyle = bg; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 60); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 10; g.beginPath(); g.roundRect(24, 24, w - 48, h - 48, 48); g.stroke();
    g.font = '170px Lilita'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = '#fff'; g.shadowBlur = 30; g.fillStyle = '#fff'; g.fillText(text, w / 2, h / 2 + 12);
  });
}
export function makeShop() {
  mats(); const g = new THREE.Group(); const w = 18, d = 12, h = 11;
  mesh(box(w, h, d), M.wall, 0, h / 2, 0, g);
  mesh(box(w + .4, .8, d + .4), lam('#22a95e'), 0, h + .4, 0, g);
  // interior window
  const inner = canvasTex(1024, 512, (c, W2, H2) => {
    const gr = c.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, '#FFF1D0'); gr.addColorStop(1, '#FFC87A'); c.fillStyle = gr; c.fillRect(0, 0, W2, H2);
    c.fillStyle = '#2A2391'; c.fillRect(60, 60, 260, 150); c.fillRect(380, 60, 260, 150); c.fillRect(700, 60, 260, 150);
    c.fillStyle = '#fff'; c.font = '44px Lilita'; c.textAlign = 'center';
    c.fillText('CHIPS', 190, 120); c.fillText('SODA', 510, 120); c.fillText('BONBONS', 830, 120);
    c.font = '30px Lilita'; c.fillText('GLACES', 190, 170); c.fillText('NOUILLES', 510, 170); c.fillText('OUVERT LA NUIT', 830, 170);
    const cols = ['#C8946A', '#F28C38', '#8FD16A', '#D94A7B', '#7B4A2E', '#A989D8'];
    for (let i = 0; i < 12; i++) { c.fillStyle = cols[i % 6]; c.beginPath(); c.roundRect(70 + i * 76, 250, 50, 72, 10); c.fill(); c.fillStyle = '#fff'; c.fillRect(70 + i * 76, 268, 50, 14); }
    c.fillStyle = '#22a95e'; c.fillRect(0, 360, W2, 152); c.fillStyle = '#17803f'; c.fillRect(0, 360, W2, 16);
  });
  const glass = mesh(box(13, 6, .2), basic('#fff', { map: inner }), 0, 3.6, d / 2 + .05, g);
  // frame
  for (const x of [-6.6, 0, 6.6]) mesh(box(.35, 6.4, .4), lam('#1d3b45'), x, 3.6, d / 2 + .15, g);
  mesh(box(13.6, .35, .4), lam('#1d3b45'), 0, 6.75, d / 2 + .15, g);
  // awning stripes
  const aw = canvasTex(512, 64, (c) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#fff' : '#22a95e'; c.fillRect(i * 32, 0, 32, 64); } });
  const awning = mesh(box(15, .3, 3.2), lam('#fff', { map: aw }), 0, 7.6, d / 2 + 1.5, g); awning.rotation.x = .35;
  const sign = mesh(box(13, 3.2, .5), [M.wall, M.wall, M.wall, M.wall, basic('#fff', { map: signTex() }), M.wall], 0, 9.6, d / 2 + .3, g);
  const sg = glowSprite('80,240,140', 26, .55); sg.position.set(0, 9.6, d / 2 + 1.5); g.add(sg);
  const wg = glowSprite('255,190,110', 22, .5); wg.position.set(0, 3.5, d / 2 + 2); g.add(wg);
  const big = makeCup('milk', 3.2); big.position.set(0, h + 2.9, 0); g.add(big);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(14, 32), new THREE.MeshBasicMaterial({ map: glowTex('255,190,110'), transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(0, .35, d / 2 + 5); g.add(pool);
  const light = new THREE.PointLight('#ffb766', 90, 45, 1); light.position.set(0, 6, d / 2 + 6); g.add(light);
  // terrace stools
  for (const x of [-7.5, 7.5]) { mesh(box(2.6, .3, 2.6), lam('#fff'), x, 2.6, d / 2 + 5, g); mesh(box(.4, 2.6, .4), lam('#1d3b45'), x, 1.3, d / 2 + 5, g); }
  g.userData = { sign, glass, sg, wg, light, big, pool, w, d, h };
  return g;
}

export function makeZzz(parent, pos, seed = 0, size = 1.4) {
  const em = { pos, seed, sprites: [] };
  for (let i = 0; i < 3; i++) { const s = textSprite('Z', { size, color: '#cfe3ff', stroke: '#1b2a6b' }); s.material.opacity = 0; parent.add(s); em.sprites.push(s); }
  em.update = (t, on = 1) => em.sprites.forEach((s, i) => { const ph = ((t * .45 + i / 3 + seed * .37) % 1); s.position.set(pos.x + Math.sin(ph * 6 + seed) * .8 + ph * 1.5, pos.y + ph * 5, pos.z); s.material.opacity = Math.sin(ph * Math.PI) * on; const k = (.6 + ph * .8) * size; s.scale.set(k * 2, k, 1); });
  return em;
}

// ---------- world ----------
export class World {
  constructor() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(1); this.renderer.setSize(W, H, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(55, W / H, .3, 900);
    this.zzz = []; this.updaters = [];
    this.scene.add(this.camera); this.fill = new THREE.PointLight('#ffe2c0', 0, 40, 1); this.fill.position.set(0, 1, 2); this.camera.add(this.fill);
  }
  night({ fog = 0.006, top = '#050824', mid = '#1a1f5c', bot = '#3b2f6e', stars = true, moon = true, amb = 1.1, sunI = 1.1 } = {}) {
    const s = this.scene;
    s.fog = new THREE.FogExp2(mid, fog);
    const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: canvasTex(16, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, top); gr.addColorStop(.42, mid); gr.addColorStop(.5, bot); gr.addColorStop(1, '#0b0d1c'); g.fillStyle = gr; g.fillRect(0, 0, 16, 512); }) }));
    s.add(sky); this.sky = sky;
    if (stars) { const r = rng(7), p = []; for (let i = 0; i < 1400; i++) { const a = r() * Math.PI * 2, e = .08 + r() * 1.4; p.push(Math.cos(a) * Math.cos(e) * 500, Math.sin(e) * 500, Math.sin(a) * Math.cos(e) * 500); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); s.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: '#fff', size: 2.2, sizeAttenuation: false, fog: false }))); }
    if (moon) { const m = new THREE.Mesh(new THREE.SphereGeometry(14, 24, 12), new THREE.MeshBasicMaterial({ color: '#FFF4D2', fog: false })); m.position.set(-120, 210, -420); s.add(m); const h = glowSprite('255,240,200', 140, .6); h.material.fog = false; h.position.copy(m.position); s.add(h); this.moon = m; this.halo = h; }
    this.hemi = new THREE.HemisphereLight('#7f8cff', '#2a1f3a', amb); s.add(this.hemi);
    const dl = new THREE.DirectionalLight('#b4c2ff', sunI); dl.position.set(-60, 120, 40); dl.castShadow = true; dl.shadow.mapSize.set(2048, 2048);
    const sc = dl.shadow.camera; sc.left = -90; sc.right = 90; sc.top = 90; sc.bottom = -90; sc.far = 400; dl.shadow.bias = -.0005;
    s.add(dl); s.add(dl.target); this.sun = dl;
  }
  ground(size = 800) { mats(); const g = new THREE.Mesh(new THREE.PlaneGeometry(size, size), M.ground); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; this.scene.add(g); }
  street({ len = 140, partyZ = null, lit = -1, shopZ = -150, seed = 3, zzz = true, shop = true, litFrac = 0 } = {}) {
    this.lamps = []; this.litWins = [];
    mats(); const s = this.scene; const r = rng(seed);
    const road = mesh(box(12, .2, len + 40), M.road, 0, .1, -len / 2 - 10, s);
    for (let z = 0; z > -len - 20; z -= 6) mesh(box(.35, .22, 3), M.line, 0, .12, z, s);
    for (const x of [-8.5, 8.5]) mesh(box(5, .55, len + 40), M.walk, x, .27, -len / 2 - 10, s);
    this.houses = []; let idx = 0;
    for (const side of [-1, 1]) {
      let z = 8;
      while (z > -len + 5) {
        const w = 10 + Math.floor(r() * 6), h = 10 + Math.floor(r() * 3) * 5, d = 10;
        const isParty = partyZ !== null && side === -1 && !this.party && Math.abs(z - w / 2 - partyZ) < w / 2 + 1, isLit = idx === lit;
        const hs = makeHouse({ w, d, h, seed: idx * 13 + seed, party: isParty, lit: isLit ? 'one' : false, dome: r() > .75 });
        hs.position.set(side * (11 + d / 2), 0, z - w / 2); hs.rotation.y = -side * Math.PI / 2; s.add(hs);
        if (litFrac) hs.userData.wins.forEach(wn => { if (r() < litFrac && wn.material === M.winDark) { wn.material = basic('#FFD27A'); wn.userData.off = r(); this.litWins.push(wn); } });
        hs.userData.idx = idx; hs.userData.side = side; this.houses.push(hs); if (isParty) this.party = hs;
        if (zzz && !isParty && !isLit) { const wp = new THREE.Vector3(0, h + 1, d / 2 + .5).applyMatrix4(hs.matrixWorld.compose(hs.position, hs.quaternion, hs.scale)); this.zzz.push(makeZzz(s, wp, idx)); }
        z -= w + 1.5 + Math.floor(r() * 2); idx++;
      }
    }
    let pz = 4; let k = 0; while (pz > -len) { for (const x of [-9.3, 9.3]) { if (pz < -118) continue; if (k % 2 === 0) { const p = makePalm(k * 7 + (x > 0 ? 1 : 2)); p.position.set(x, .5, pz); s.add(p); } else { const l = makeLamp(); l.position.set(x, .5, pz); l.rotation.y = x > 0 ? Math.PI : 0; s.add(l); this.lamps.push(l); } } pz -= 13; k++; }
    if (shop) { const sh = makeShop(); sh.position.set(0, 0, shopZ); s.add(sh); this.shop = sh; }
    // filler houses around shop
    for (const x of [-22, 22]) { const hs = makeHouse({ w: 14, d: 12, h: 15, seed: x > 0 ? 91 : 92 }); hs.position.set(x, 0, shopZ - 2); s.add(hs); this.zzz.push(makeZzz(s, new THREE.Vector3(x, 17, shopZ + 5), x)); }
    // backdrop skyline
    for (let i = 0; i < 26; i++) { const hs = makeHouse({ w: 10 + r() * 10, d: 10, h: 10 + Math.floor(r() * 4) * 5, seed: 200 + i }); hs.position.set(-130 + i * 10.5, 0, shopZ - 30 - r() * 30); this.scene.add(hs); }
    return this;
  }
  update(t) { this.zzz.forEach(z => z.update(t)); this.updaters.forEach(f => f(t)); }
  render() { this.renderer.render(this.scene, this.camera); }
  look(pos, at, fov = 55, roll = 0) { const c = this.camera; c.position.set(...pos); c.up.set(Math.sin(roll), Math.cos(roll), 0); c.lookAt(...at); if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); } }
  project(v) { const p = v.clone().project(this.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H, p.z]; }
}

// ---------- HUD ----------
export const FONT = 'Lilita';
export function caption(g, text, t, t0, { y = 560, size = 104, maxW = 940, color = '#fff', hi = C.yellow, stroke = '#000', per = .11, out = 1e9 } = {}) {
  if (t < t0 || t > out) return;
  const fade = 1 - seg(t, out - .15, out);
  g.save(); g.font = `${size}px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  const words = text.split(' '); const lines = [[]]; let lw = 0; const sp = size * .3;
  for (const w0 of words) { const w = w0.replace(/\*/g, ''); const ww = g.measureText(w).width; if (lw + ww > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(w0); lw += ww + sp; }
  let wi = 0;
  lines.forEach((ln, li) => {
    const tw = ln.reduce((a, w) => a + g.measureText(w.replace(/\*/g, '')).width, 0) + sp * (ln.length - 1);
    let x = W / 2 - tw / 2; const yy = y + li * size * 1.08;
    for (const w0 of ln) {
      const w = w0.replace(/\*/g, ''); const ww = g.measureText(w).width; const u = seg(t, t0 + wi * per, t0 + wi * per + .18);
      if (u > 0) {
        const sc = easeBack(u) * (w0.includes('*') ? 1.12 : 1);
        g.save(); g.globalAlpha = Math.min(1, u * 2) * fade; g.translate(x + ww / 2, yy - size * .35); g.scale(sc, sc); g.rotate(w0.includes('*') ? -.04 : 0);
        g.lineWidth = size * .2; g.strokeStyle = stroke; g.strokeText(w, -ww / 2, size * .35);
        g.fillStyle = w0.includes('*') ? hi : color; g.fillText(w, -ww / 2, size * .35); g.restore();
      }
      x += ww + sp; wi++;
    }
  });
  g.restore();
}
export function pill(g, text, x, y, { size = 46, bg = 'rgba(10,14,40,.72)', color = '#fff', icon = null, align = 'center' } = {}) {
  g.save(); g.font = `${size}px ${FONT}`; const tw = g.measureText(text).width; const pw = tw + size * 1.2 + (icon ? size * 1.1 : 0), ph = size * 1.55;
  const x0 = align === 'center' ? x - pw / 2 : align === 'right' ? x - pw : x;
  g.fillStyle = bg; g.beginPath(); g.roundRect(x0, y - ph / 2, pw, ph, ph / 2); g.fill();
  g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(text, x0 + size * .6 + (icon ? size * 1.1 : 0), y + size * .06);
  if (icon) icon(g, x0 + size * .6 + size * .45, y, size * .45);
  g.restore();
}
export function moonIcon(g, x, y, r) { g.fillStyle = C.yellow; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(10,14,40,1)'; g.beginPath(); g.arc(x + r * .45, y - r * .3, r * .85, 0, 7); g.fill(); }
export function vignette(g, k = .55) { const r = g.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .75); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, `rgba(0,0,10,${k})`); g.fillStyle = r; g.fillRect(0, 0, W, H); }
export function flash(g, a, color = '255,255,255') { if (a <= 0) return; g.fillStyle = `rgba(${color},${a})`; g.fillRect(0, 0, W, H); }
export function star(g, x, y, r, rot = 0) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = rot + i * Math.PI / 4, rr = i % 2 ? r * .38 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }
export function aura(g, t, t0, x, y, text = '+1000 AURA') {
  const u = t - t0; if (u < 0 || u > 2.6) return;
  g.save();
  const a = 1 - seg(u, 2.1, 2.6);
  for (let i = 0; i < 22; i++) { const ph = (u * .8 + i / 22) % 1; const ax = x + Math.sin(i * 2.4) * 260 * (.4 + ph), ay = y + 120 - ph * 520; g.globalAlpha = a * Math.sin(ph * Math.PI); g.fillStyle = i % 3 ? C.yellow : '#fff'; star(g, ax, ay, 14 + (i % 4) * 6, u * 3 + i); }
  g.globalAlpha = a; const sc = easeBack(seg(u, 0, .3)) * (1 + Math.sin(u * 10) * .02);
  g.translate(x, y - 40 - u * 30); g.scale(sc, sc); g.rotate(-.06);
  g.font = `118px ${FONT}`; g.textAlign = 'center'; g.lineJoin = 'round';
  const gr = g.createLinearGradient(0, -80, 0, 30); gr.addColorStop(0, '#FFF6A8'); gr.addColorStop(1, '#FFB000');
  g.lineWidth = 24; g.strokeStyle = '#3a1d00'; g.strokeText(text, 0, 0); g.fillStyle = gr; g.fillText(text, 0, 0);
  g.restore();
}
export function bubble(g, text, x, y, { size = 50, t = 1 } = {}) {
  if (t <= 0) return; g.save(); g.font = `${size}px ${FONT}`; const tw = g.measureText(text).width; const pw = tw + 70, ph = size * 1.7;
  g.translate(x, y); g.scale(easeBack(t), easeBack(t));
  g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 6; g.beginPath(); g.roundRect(-pw / 2, -ph - 26, pw, ph, 28); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-18, -29); g.lineTo(0, 0); g.lineTo(18, -29); g.fill(); g.beginPath(); g.moveTo(-18, -26); g.lineTo(0, 0); g.lineTo(18, -26); g.stroke();
  g.fillStyle = '#fff'; g.fillRect(-16, -34, 32, 10);
  g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, -26 - ph / 2 + 4); g.restore();
}
let logoImg = null;
export async function loadAssets() {
  await document.fonts.load(`100px ${FONT}`); await document.fonts.load('100px Luckiest');
}
export function endCard(g, t, t0, big = 'Tag ton pote qui dort *jamais*', small = 'Partie 2 ?') {
  const u = t - t0; if (u < 0) return;
  g.save();
  const r = Math.hypot(W, H) * easeOut(seg(u, 0, .45));
  g.beginPath(); g.arc(W / 2, H * .45, r, 0, 7); g.clip();
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0b1040'); gr.addColorStop(1, '#3a1f6e'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { g.globalAlpha = .4 + .6 * Math.abs(Math.sin(u * 3 + i)); g.fillStyle = '#fff'; star(g, (i * 193) % W, (i * 331) % H, 4 + (i % 4) * 3, i); }
  g.globalAlpha = 1;
  const zs = easeBack(seg(u, .15, .5)); g.save(); g.translate(W / 2, 640); g.scale(zs, zs); g.rotate(Math.sin(u * 3) * .06);
  g.font = '260px Luckiest'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 30; g.strokeStyle = '#000'; g.strokeText('Zzz', 0, 0); g.fillStyle = '#cfe3ff'; g.fillText('Zzz', 0, 0); g.restore();
  caption(g, big, t, t0 + .35, { y: 1000, size: 110 });
  caption(g, small, t, t0 + .9, { y: 1340, size: 90, color: C.yellow });
  g.restore();
}
