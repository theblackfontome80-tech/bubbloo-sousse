import { THREE, W, H, C, World, Char, makeCup, makeHouse, makeShop, makeZzz, makePalm, makeLamp, textSprite, glowSprite, canvasTex, mesh, kf, seg, ease, easeOut, easeBack, lerp, rng, caption, pill, moonIcon, vignette, flash, aura, bubble, endCard, star, FONT, M } from './engine.js';

const V3 = (a) => new THREE.Vector3(...a);
const clock = (g, t, from, to, dur, hh = '03') => { const m = Math.floor(lerp(from, to, Math.min(1, t / dur))); const mm = String(m).padStart(2, '0'); pill(g, `${hh}:${mm}`, W / 2, 330, { size: 50, icon: moonIcon }); };
const punch = (t, t0, k = 1) => { const u = t - t0; if (u < 0 || u > .6) return { zoom: 1, shake: 0, fl: 0 }; return { zoom: 1 + .14 * k * Math.exp(-u * 7), shake: 26 * k * Math.exp(-u * 6), fl: .85 * Math.exp(-u * 9) }; };
const barista = () => new Char({ shirt: '#ffffff', pants: '#1d3b45', hair: '#111', cap: C.cyan, face: 'happy', logo: false, skin: '#C98E62' });

// =============== V1 : Tout Sousse dort… sauf moi ===============
function v1() {
  const w = new World(); w.night(); w.ground(); w.street({ seed: 5 });
  const s = w.scene; const shopZ = -150;
  const hero = new Char({ face: 'smug' }); s.add(hero.g);
  const cup = makeCup('milk', 1); const bar = barista(); bar.g.position.set(5, .55, shopZ + 8); bar.g.rotation.y = -.5; s.add(bar.g);
  const P = { pop: 9.7, sip: 10.7, huss: 11.35, end: 12.7 };
  return {
    dur: 15.2, world: w,
    update(t) {
      w.update(t); hero.reset(); bar.reset(); bar.armR.rotation.x = Math.sin(t * 3) * .05;
      let hp, ry = Math.PI, walking = 1;
      if (t < 6.2) { const u = seg(t, 2.6, 6.2); hp = u < .25 ? [lerp(-8, 0, u / .25), .55, lerp(-18, -21, u / .25)] : [0, .55, lerp(-21, -44, (u - .25) / .75)]; ry = u < .25 ? Math.PI * .75 : Math.PI; walking = t > 2.6 ? 1 : 0; if (t < 2.6) hp = [-8, .55, -18]; }
      else if (t < 8.6) hp = [0, .55, lerp(-70, -88, seg(t, 6.2, 8.6))];
      else if (t < 10.4) { const u = seg(t, 8.6, 10.0); hp = [lerp(-.5, -1.5, u), .55, lerp(-124, -137, easeOut(u))]; walking = u < 1 ? 1 - u * .3 : 0; }
      else { hp = [-1.5, .55, -137]; walking = 0; }
      hero.g.position.set(...hp); hero.g.rotation.y = t >= 10.4 ? lerp(Math.PI - .25, .35, ease(seg(t, 10.3, 10.7))) : ry;
      if (walking) hero.walk(t * 9.5, walking);
      if (t > P.pop) { if (!hero.held) hero.hold(cup); cup.scale.setScalar(easeBack(seg(t, P.pop, P.pop + .25))); hero.holdPose(seg(t, P.pop, P.pop + .3)); }
      if (t > P.sip) hero.sipPose(seg(t, P.sip, P.sip + .35) - seg(t, 12.1, 12.45));
      hero.face(t > P.huss ? 'wow' : t > 3 ? 'smug' : 'happy');
      // cameras
      if (t < 3.2) w.look(kf(t, [[0, [0, 44, 30]], [3.2, [0, 32, 8]]]), [0, 6, -95], 55);
      else if (t < 6.2) { w.look([hero.g.position.x + 3.5, 6.5, hero.g.position.z + 13], [hero.g.position.x - .5, 4, hero.g.position.z - 25], 58); }
      else if (t < 8.6) { const z = hero.g.position.z; w.look([kf(t, [[6.2, 4], [8.6, -3]]), 5.5, z - 11], [0, 4.6, z], 50); }
      else if (t < 10.4) w.look(kf(t, [[8.6, [7, 2.2, -112]], [10.4, [4.5, 2.8, -122]]]), [-1, 7.5, shopZ], 62);
      else { const p = punch(t, P.huss); w.look(kf(t, [[10.4, [3.5, 6.2, -127.5]], [12.7, [2.6, 5.8, -130]]]), [-1.4, 5.1, -137], 50 - (t > P.huss ? 4 : 0)); return { zoom: p.zoom, shake: p.shake }; }
      return {};
    },
    hud(g, t) {
      vignette(g, .5);
      if (t < P.end) clock(g, t, 12, 17, 12);
      caption(g, 'Il est *3h* du mat…', t, .3, { out: 3.1 });
      caption(g, 'Toute ma ville *dort*…', t, 3.3, { out: 6.1 });
      caption(g, '…sauf *moi.*', t, 6.35, { out: 8.5, size: 130 });
      caption(g, 'Mission : *snack* de 3h', t, 8.7, { out: 10.5 });
      flash(g, punch(t, P.huss).fl);
      if (t > P.huss && t < P.end) { caption(g, 'HUSS.', t, P.huss, { y: 760, size: 230, per: 0, hi: C.yellow }); aura(g, t, P.huss + .1, W / 2, 1180); }
      endCard(g, t, P.end, 'Tag ton pote qui dort *jamais*', 'Partie 2 ?');
    }
  };
}


// =============== V2 : tout le monde fait la fête… sauf moi ===============
function v2() {
  const w = new World(); w.night(); w.ground(); w.street({ seed: 11, partyZ: -112 });
  const s = w.scene; const shopZ = -150; const ph = w.party; const H0 = ph.userData.h;
  const dancers = []; const cols = ['#ff4d8d', '#ffc83d', '#7cff6b', '#b35cff', '#ff8a3d'];
  for (let i = 0; i < 5; i++) { const c = new Char({ shirt: cols[i], pants: '#222', face: 'grin', logo: false, hair: ['#111', '#6b3b1b', '#e0b040', '#111', '#3b1b6b'][i], skin: ['#F2C9A0', '#C98E62', '#8D5A3B', '#F2C9A0', '#E0B08A'][i] }); c.g.position.set(-ph.userData.w / 2 + 2 + i * (ph.userData.w - 4) / 4, H0, (i % 2) * 2.5 - 1.2); ph.add(c.g); dancers.push(c); }
  const lights = [0, 1].map(i => { const l = new THREE.PointLight('#ff00aa', 120, 40, 1); l.position.set(-4 + i * 8, H0 + 5, 8); ph.add(l); return l; });
  const glows = [0, 1, 2].map(i => { const g = glowSprite('255,80,200', 22, .6); g.position.set(-5 + i * 5, H0 + 4, 4); ph.add(g); return g; });
  const bangs = dancers.map(() => { const b = textSprite('!', { size: 3, color: C.yellow, stroke: '#000' }); b.scale.set(0, 0, 1); s.add(b); return b; });
  const hero = new Char({ face: 'smug' }); s.add(hero.g); hero.g.position.set(-7.5, 2.6, shopZ + 11); hero.g.rotation.y = .1;
  const cup = makeCup('berry'); hero.hold(cup);
  const stack = ['mojito', 'frappe', 'milk'].map((k, i) => { const c = makeCup(k, 1.25); c.position.set(-11.3 + i * 1.1, .6, shopZ + 11.5); c.scale.setScalar(0); s.add(c); return c; });
  const table = mesh(new THREE.BoxGeometry(3.8, .3, 2.4), new THREE.MeshLambertMaterial({ color: '#fff' }), -10.2, 2.4, shopZ + 11.5, s); mesh(new THREE.BoxGeometry(.4, 2.4, .4), new THREE.MeshLambertMaterial({ color: '#1d3b45' }), -10.2, 1.2, shopZ + 11.5, s);
  stack.forEach(c => c.position.y = 3.2);
  const P = { whip: 4.2, pops: [7.3, 7.85, 8.4], stare: 10.0, aura: 11.2, end: 12.8 };
  return {
    dur: 15.3, world: w,
    update(t) {
      w.update(t);
      const hue = (t * .9) % 1; M.party.color.setHSL(hue, 1, .6); lights.forEach((l, i) => l.color.setHSL((hue + i * .5) % 1, 1, .55)); glows.forEach((g, i) => g.material.color.setHSL((hue + i * .33) % 1, 1, .6));
      const stare = t > P.stare;
      dancers.forEach((d, i) => { d.reset(); if (!stare) { d.dance(t + i * .3, 1 + i * .07); d.g.rotation.y = 0; } else { d.g.rotation.y = lerp(0, 1.1, ease(seg(t, P.stare, P.stare + .3))); d.face('wow'); }
        const wp = new THREE.Vector3(); d.head.getWorldPosition(wp); bangs[i].position.set(wp.x, wp.y + 4, wp.z); const k = stare ? easeBack(seg(t, P.stare + .2 + i * .08, P.stare + .5 + i * .08)) * 3 : 0; bangs[i].scale.set(k, k * 2 / 2, 1); });
      hero.reset(); hero.sit(); hero.holdPose(1);
      const sip = seg(t, 5.2, 5.6) - seg(t, 6.3, 6.6) + seg(t, P.aura, P.aura + .3); hero.sipPose(Math.min(1, sip)); hero.head.rotation.y = t > 8.9 && t < P.stare ? Math.sin(t * 6) * .25 : 0;
      hero.face(t > P.aura ? 'cool' : 'smug');
      stack.forEach((c, i) => c.scale.setScalar(1.25 * easeBack(seg(t, P.pops[i], P.pops[i] + .25))));
      // cameras
      if (t < P.whip) { const a = kf(t, [[0, 0], [P.whip, 1]]); const pp = ph.position; w.look([pp.x + 20 - a * 4, H0 - 2 + a * 2, pp.z + 14 + a * 4], [pp.x + 2, H0 + 3, pp.z], 52); }
      else if (t < P.stare) { const u = seg(t, P.whip, P.whip + .35); w.fill.intensity = 30; w.look(kf(t, [[P.whip, [-7, 7.6, shopZ + 27]], [7, [-7.8, 7.4, shopZ + 25]], [P.stare, [-8.2, 7.2, shopZ + 24]]]), [-9, 6, shopZ + 11.5], 52, (1 - easeOut(u)) * .9); }
      else if (t < P.aura) { w.fill.intensity = 0; w.look(kf(t, [[P.stare, [3, 7, ph.position.z - 22]], [P.aura, [2, 8, ph.position.z - 17]]]), [ph.position.x + 2, H0 + 3, ph.position.z], 50); }
      else { w.fill.intensity = 30; const p = punch(t, P.aura, .8); w.look(kf(t, [[P.aura, [-7.5, 7.4, shopZ + 23]], [P.end, [-7.8, 7.2, shopZ + 22]]]), [-8.6, 6.2, shopZ + 11.5], 50); return { zoom: p.zoom, shake: p.shake }; }
      const wu = t - P.whip; if (wu > -.2 && wu < .35) return { shake: 14 * (1 - Math.abs(wu) / .35), zoom: 1.06 };
      return {};
    },
    hud(g, t) {
      vignette(g, .5);
      if (t < P.end) pill(g, 'Samedi soir · 2h du mat', W / 2, 330, { size: 46, icon: moonIcon });
      caption(g, 'Dans cette ville, tout le monde sort faire la *fête*…', t, .3, { out: P.whip });
      flash(g, Math.max(0, 1 - Math.abs(t - P.whip) / .18) * .9);
      caption(g, '…sauf *moi.*', t, P.whip + .15, { out: 6.9, size: 130 });
      caption(g, 'Moi : mon *3ème* slush de la soirée', t, 7.0, { out: P.stare - .05 });
      P.pops.forEach((tp, i) => { if (t > tp && t < P.stare) { const v = easeBack(seg(t, tp, tp + .2)); g.save(); g.translate(250 + i * 290, 1500); g.scale(v, v); g.font = `110px ${FONT}`; g.textAlign = 'center'; g.lineWidth = 20; g.lineJoin = 'round'; g.strokeStyle = '#000'; g.strokeText(`x${i + 1}`, 0, 0); g.fillStyle = C.yellow; g.fillText(`x${i + 1}`, 0, 0); g.restore(); } });
      caption(g, 'Eux en voyant mon *slush* :', t, P.stare + .05, { out: P.aura - .05 });
      flash(g, punch(t, P.aura, .8).fl * .8);
      if (t > P.aura && t < P.end) { caption(g, 'La vraie *soirée*.', t, P.aura, { per: .05, size: 120 }); aura(g, t, P.aura + .1, W / 2, 1300); }
      endCard(g, t, P.end, 'Tag ton pote qui sort *sans toi*', 'Les vrais savent.');
    }
  };
}

// =============== V3 : Speedrun lit → Bubbloo ===============
function v3() {
  const w = new World(); w.night(); w.ground(); w.street({ seed: 21 });
  const s = w.scene; const shopZ = -150; const L = (c) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .35 });
  // bedroom far away
  const R = new THREE.Group(); R.position.set(300, 0, 0); s.add(R);
  mesh(new THREE.BoxGeometry(24, .4, 20), new THREE.MeshLambertMaterial({ color: '#8b6a4e' }), 0, 0, 0, R);
  mesh(new THREE.BoxGeometry(24, 16, .4), new THREE.MeshLambertMaterial({ color: '#3b4a8c' }), 0, 8, -10, R);
  mesh(new THREE.BoxGeometry(.4, 16, 20), new THREE.MeshLambertMaterial({ color: '#34407a' }), -12, 8, 0, R);
  const winTex = canvasTex(256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#060a2a'); gr.addColorStop(1, '#2a2470'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#FFF4D2'; g.beginPath(); g.arc(180, 70, 28, 0, 7); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 30; i++) g.fillRect((i * 71) % 256, (i * 37) % 160, 3, 3); g.fillStyle = '#0a0d22'; for (let i = 0; i < 6; i++) g.fillRect(i * 44, 170 + (i % 3) * 18, 40, 90); });
  mesh(new THREE.BoxGeometry(7, 6, .2), new THREE.MeshBasicMaterial({ map: winTex }), 5, 9, -9.7, R);
  mesh(new THREE.BoxGeometry(7.6, .5, .6), new THREE.MeshLambertMaterial({ color: '#fff' }), 5, 5.8, -9.5, R);
  mesh(new THREE.BoxGeometry(7, 1.6, 12), new THREE.MeshLambertMaterial({ color: '#f0f0f0' }), -6, 1.6, -2, R);
  mesh(new THREE.BoxGeometry(7.4, 1.2, 12.4), new THREE.MeshLambertMaterial({ color: '#5a3d2b' }), -6, .6, -2, R);
  mesh(new THREE.BoxGeometry(7.1, .6, 8), new THREE.MeshLambertMaterial({ color: C.cyan }), -6, 2.6, .2, R);
  mesh(new THREE.BoxGeometry(4, .8, 2.2), new THREE.MeshLambertMaterial({ color: '#fff' }), -6, 2.8, -6.3, R);
  mesh(new THREE.BoxGeometry(3, 3, 3), new THREE.MeshLambertMaterial({ color: '#5a3d2b' }), 0, 1.5, -6, R);
  const alarm = canvasTex(256, 128, (g) => { g.fillStyle = '#111'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ff2a2a'; g.font = '92px Luckiest'; g.textAlign = 'center'; g.fillText('02:58', 128, 104); });
  mesh(new THREE.BoxGeometry(2.4, 1.2, 1), [M.road, M.road, M.road, M.road, new THREE.MeshBasicMaterial({ map: alarm }), M.road], 0, 3.6, -5.5, R);
  const lampL = new THREE.PointLight('#8fa0ff', 60, 40, 1); lampL.position.set(4, 10, 4); R.add(lampL);
  const redL = new THREE.PointLight('#ff3030', 25, 10, 1); redL.position.set(0, 4.5, -4); R.add(redL);
  // obby
  const pcols = ['#ff3b6b', '#ffc83d', '#3be38a', '#3bb8ff', '#b35cff', '#ff8a3d', '#3be38a', '#ffc83d', '#3bb8ff'];
  const pts = [[-2, 16, -14], [3, 18, -26], [-3, 20, -38], [2, 19, -51], [-2, 21, -64], [3, 22, -77], [-1, 20, -90], [2, 18, -103], [0, 15, -116]];
  pts.forEach((p, i) => { const pl = mesh(new THREE.BoxGeometry(5.2, 1, 5.2), L(pcols[i]), p[0], p[1] - .5, p[2], s); for (let a = -1; a <= 1; a += 2) for (let b = -1; b <= 1; b += 2) mesh(new THREE.CylinderGeometry(.5, .5, .3, 10), L(pcols[i]), p[0] + a * 1.3, p[1] + .1, p[2] + b * 1.3, s); });
  const kill = []; [[0, 19.2, -44.5], [0, 20.4, -70.5], [0, 19, -96.5]].forEach(p => { kill.push(mesh(new THREE.BoxGeometry(6, .6, 3), new THREE.MeshBasicMaterial({ color: '#ff1a1a' }), ...p, s)); const gl = glowSprite('255,40,40', 9, .7); gl.position.set(...p); s.add(gl); });
  const spinner = mesh(new THREE.BoxGeometry(9, .5, .5), new THREE.MeshBasicMaterial({ color: '#ff1a1a' }), pts[4][0], pts[4][1] + 1.2, pts[4][2], s);
  const flag = new THREE.Group(); mesh(new THREE.BoxGeometry(.3, 5, .3), new THREE.MeshLambertMaterial({ color: '#ddd' }), 0, 2.5, 0, flag); mesh(new THREE.BoxGeometry(2.4, 1.4, .15), L('#3be38a'), 1.3, 4.2, 0, flag); flag.position.set(pts[4][0] + 1.8, pts[4][1], pts[4][2] - 1.5); s.add(flag);
  const ground = [0, .55, -137];
  const hero = new Char({ face: 'sleep' }); s.add(hero.g); const cup = makeCup('mojito');
  const bar = barista(); bar.g.position.set(5, .55, shopZ + 8); bar.g.rotation.y = -.6; s.add(bar.g);
  const hop0 = 2.9, hd = .56; const path = [...pts, ground]; const nh = path.length - 1; const land = hop0 + nh * hd; // ~8.5
  const P = { wake: 1.0, jumpOut: 1.9, cut: 2.5, land, wr: land + .15, pop: land + 1.3, sip: land + 1.8, aura: land + 2.2, end: land + 3.6 };
  confetti.length = 0; for (let i = 0; i < 90; i++) confetti.push([Math.random() * W, -Math.random() * 600, 6 + Math.random() * 10, Math.random() * 6, ['#ff3b6b', '#ffc83d', '#3be38a', '#3bb8ff', '#fff'][i % 5]]);
  return {
    dur: P.end + 2.4, world: w,
    update(t) {
      w.update(t); hero.reset(); spinner.rotation.y = t * 3; bar.reset();
      if (t < P.cut) {
        const up = seg(t, P.jumpOut - .5, P.jumpOut);
        hero.g.position.set(300 - 6, lerp(3.2, .3, up), lerp(-1, 1, up)); hero.g.rotation.set(lerp(-Math.PI / 2, 0, easeBack(up)), up > .5 ? lerp(0, -2.2, seg(t, P.jumpOut, P.cut)) : 0, 0);
        if (t > P.jumpOut) { const u = seg(t, P.jumpOut, P.cut); hero.g.position.set(lerp(294, 305, u), .3 + Math.sin(u * Math.PI) * 6 + u * 3, lerp(1, -9, u)); hero.armL.rotation.x = hero.armR.rotation.x = -2.8; }
        hero.face(t > P.wake ? 'wow' : 'sleep'); w.fill.intensity = 20;
        const sh = t > P.wake && t < P.wake + .4 ? 1 : 0;
        w.look(kf(t, [[0, [300 + 3, 9, 10]], [P.jumpOut, [300 + 1, 8, 8]], [P.cut, [300 + 2, 9, 12]]]), t < P.jumpOut ? [294, 3, -1] : [hero.g.position.x, hero.g.position.y, hero.g.position.z], 50);
        return { shake: sh * 14 };
      }
      w.fill.intensity = 0; hero.g.rotation.set(0, Math.PI, 0);
      let pos;
      if (t < hop0) { pos = [pts[0][0], pts[0][1], pts[0][2] + 8 - 8 * seg(t, P.cut, hop0)]; pos[1] += Math.sin(seg(t, P.cut, hop0) * Math.PI) * 3; hero.walk(t * 12); }
      else if (t < land) { const k = Math.floor((t - hop0) / hd), u = (t - hop0) / hd - k; const a = path[k], b = path[k + 1]; pos = lerpV3(a, b, u); pos[1] += Math.sin(u * Math.PI) * (4 + (k === nh - 1 ? 3 : 0)); hero.legL.rotation.x = -.9; hero.legR.rotation.x = .5; hero.armL.rotation.x = -2.6; hero.armR.rotation.x = -2.2; hero.armL.rotation.z = -.3; hero.armR.rotation.z = .3; }
      else { pos = ground.slice(); const sq = seg(t, land, land + .25); hero.body.position.y = -Math.sin(sq * Math.PI) * .4; hero.g.rotation.y = lerp(Math.PI, .3, ease(seg(t, land + .5, land + 1))); }
      hero.g.position.set(...pos); hero.face(t > P.aura ? 'cool' : t > land ? 'grin' : 'wow');
      if (t > P.pop) { if (!hero.held) hero.hold(cup); cup.scale.setScalar(easeBack(seg(t, P.pop, P.pop + .25))); hero.holdPose(seg(t, P.pop, P.pop + .3)); }
      if (t > P.sip) hero.sipPose(seg(t, P.sip, P.sip + .35));
      if (t < land) { const hp = hero.g.position; w.look([hp.x + 7, hp.y + 8, hp.z + 15], [hp.x - 1, hp.y + 1, hp.z - 14], 60); }
      else if (t < P.pop) w.look(kf(t, [[land, [8, 5, -118]], [P.pop, [5, 4, -124]]]), [0, 6, shopZ], 60);
      else { w.fill.intensity = 30; const p = punch(t, P.aura, .9); w.look(kf(t, [[P.pop, [3.2, 6.2, -127.5]], [P.end, [2.4, 5.9, -129.5]]]), [0, 5, -137], 50); return { zoom: p.zoom, shake: p.shake }; }
      const lp = punch(t, land, .7); return { zoom: lp.zoom, shake: lp.shake };
    },
    hud(g, t) {
      vignette(g, .45);
      if (t < P.end) {
        g.save(); g.fillStyle = 'rgba(10,14,40,.75)'; g.beginPath(); g.roundRect(W / 2 - 330, 270, 660, 190, 36); g.fill();
        g.textAlign = 'center'; g.fillStyle = C.yellow; g.font = `44px ${FONT}`; g.fillText('SPEEDRUN · LIT → ÉPICERIE', W / 2, 330);
        const el = Math.max(0, Math.min(t, P.wr) - P.wake); const ss = Math.floor(el), cs = Math.floor((el - ss) * 100);
        g.font = '96px Luckiest'; g.fillStyle = t > P.wr ? '#3be38a' : '#fff'; g.fillText(`00:${String(ss).padStart(2, '0')}.${String(cs).padStart(2, '0')}`, W / 2, 432); g.restore();
      }
      caption(g, '02h58. L\'épicerie ferme à *3h.*', t, .2, { out: P.cut, y: 620 });
      flash(g, Math.max(0, 1 - Math.abs(t - P.cut) / .15));
      caption(g, 'Mode *obby* activé', t, P.cut + .2, { out: 5.4, y: 620 });
      if (t > 5.4 && t < 6.6) pill(g, 'CHECKPOINT ✓', W / 2, 620, { size: 60, bg: '#22b35a' });
      caption(g, 'Pas le temps de *mourir*', t, 6.6, { out: P.land - .05, y: 620 });
      flash(g, punch(t, P.land, .7).fl * .6);
      if (t > P.wr && t < P.pop + .6) {
        const v = easeBack(seg(t, P.wr, P.wr + .3)); g.save(); g.translate(W / 2, 760); g.scale(v, v); g.rotate(-.05);
        g.fillStyle = C.yellow; g.strokeStyle = '#000'; g.lineWidth = 10; g.beginPath(); g.roundRect(-440, -110, 880, 220, 40); g.fill(); g.stroke();
        g.fillStyle = '#000'; g.textAlign = 'center'; g.font = `96px ${FONT}`; g.fillText('NOUVEAU RECORD', 0, 0); g.font = `56px ${FONT}`; g.fillText('02:59:58 · juste à temps', 0, 70); g.restore();
        const u = t - P.wr; confetti.forEach(c => { g.fillStyle = c[4]; g.save(); g.translate(c[0] + Math.sin(u * 3 + c[3]) * 40, c[1] + u * 900); g.rotate(u * 5 + c[3]); g.fillRect(-c[2], -c[2] / 2, c[2] * 2, c[2]); g.restore(); });
      }
      flash(g, punch(t, P.aura, .9).fl);
      if (t > P.aura && t < P.end) { caption(g, 'GG.', t, P.aura, { y: 760, size: 230, per: 0 }); aura(g, t, P.aura + .1, W / 2, 1200, '+1000 AURA'); }
      endCard(g, t, P.end, 'Ton record à *battre*', 'Abonne-toi pour la partie 2');
    }
  };
}
const confetti = [];
const lerpV3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

// =============== V4 : toute la ville révise… sauf moi ===============
function v4() {
  const w = new World(); const s = w.scene; s.background = new THREE.Color('#1a1f3a');
  s.add(new THREE.HemisphereLight('#fff3e0', '#5a4a6a', 1.6));
  const dl = new THREE.DirectionalLight('#fff0d8', 1.6); dl.position.set(20, 40, 30); dl.castShadow = true; dl.shadow.mapSize.set(2048, 2048); Object.assign(dl.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40 }); s.add(dl);
  const L = c => new THREE.MeshLambertMaterial({ color: c });
  const floorTex = canvasTex(512, 512, (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#b9875a' : '#a97a50'; g.fillRect(0, i * 32, 512, 32); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, i * 32 + 30, 512, 2); } }); floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(3, 3);
  mesh(new THREE.BoxGeometry(60, .4, 60), new THREE.MeshLambertMaterial({ map: floorTex }), 0, -.2, 0, s);
  mesh(new THREE.BoxGeometry(60, 26, .5), L('#efe6d2'), 0, 13, -24, s); mesh(new THREE.BoxGeometry(60, 7, .6), L(C.cyan), 0, 3.5, -23.9, s);
  for (const x of [-26, 26]) { mesh(new THREE.BoxGeometry(.5, 26, 60), L('#e6dcc6'), x, 13, 0, s); mesh(new THREE.BoxGeometry(.6, 7, 60), L(C.cyan), x * .99, 3.5, 0, s); }
  const board = canvasTex(1024, 400, (g) => { g.fillStyle = '#1f4a3a'; g.fillRect(0, 0, 1024, 400); g.strokeStyle = '#8a6a3a'; g.lineWidth = 24; g.strokeRect(0, 0, 1024, 400); g.fillStyle = '#f4f4e8'; g.font = '84px Lilita'; g.textAlign = 'center'; g.fillText('BAC 2027 · RÉVISIONS', 512, 120); g.font = '50px Lilita'; g.textAlign = 'left'; g.fillText('∫ f(x)dx = ?', 90, 220); g.fillText('E = mc²', 90, 300); g.fillText('Δ = b² − 4ac', 560, 220); g.fillText('sin²x + cos²x = 1', 560, 300); });
  mesh(new THREE.BoxGeometry(30, 11.7, .3), new THREE.MeshLambertMaterial({ map: board }), 0, 13, -23.6, s);
  const clk = canvasTex(256, 256, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#222'; g.stroke(); g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 128); g.lineTo(118, 50); g.moveTo(128, 128); g.lineTo(80, 196); g.stroke(); });
  mesh(new THREE.CylinderGeometry(2, 2, .3, 24), new THREE.MeshLambertMaterial({ map: clk }), 19, 19, -23.5, s).rotation.x = Math.PI / 2;
  for (const x of [-14, 14]) for (const z of [-10, 8]) { mesh(new THREE.BoxGeometry(10, .4, 1.2), new THREE.MeshBasicMaterial({ color: '#fff8e0' }), x, 25.5, z, s); }
  const studs = []; const seats = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const x = (c - 1) * 13, z = -10 + r * 10;
    mesh(new THREE.BoxGeometry(7, .5, 4), L('#c99a6a'), x, 3.6, z, s); for (const a of [-3, 3]) for (const b of [-1.6, 1.6]) mesh(new THREE.BoxGeometry(.4, 3.4, .4), L('#555'), x + a, 1.7, z + b, s);
    mesh(new THREE.BoxGeometry(3.2, .4, 3), L('#3b6fb5'), x, 2.2, z + 3.4, s); mesh(new THREE.BoxGeometry(3.2, 3.2, .4), L('#3b6fb5'), x, 3.8, z + 5, s);
    const book = mesh(new THREE.BoxGeometry(2.6, .3, 1.8), L('#ffffff'), x, 4, z + .6, s); mesh(new THREE.BoxGeometry(2.8, .2, 2), L(['#d94a4a', '#2a7bd9', '#3bb36a'][(r + c) % 3]), x, 3.85, z + .6, s);
    seats.push([x, z]);
  }
  const heroSeat = seats[8];
  const pal = ['#ff7a59', '#7a59ff', '#59c3ff', '#ffb359', '#59ff9c', '#ff59a8', '#c0c0c0', '#e6d259'];
  seats.forEach(([x, z], i) => { if (i === 8) return; const c = new Char({ shirt: pal[i], pants: '#333', face: i % 3 === 0 ? 'sleep' : 'tired', logo: false, skin: ['#F2C9A0', '#C98E62', '#8D5A3B', '#E0B08A'][i % 4], hair: ['#111', '#6b3b1b', '#2b1a10', '#c08a30'][i % 4] }); c.g.position.set(x, 0, z + 3.4); c.g.rotation.y = Math.PI; s.add(c.g); studs.push(c); });
  const zz = studs.map((c, i) => i % 3 === 0 ? makeZzz(s, new THREE.Vector3(c.g.position.x, 8, c.g.position.z - 1.5), i, 1) : null);
  const hero = new Char({ face: 'cool' }); hero.g.position.set(heroSeat[0], 0, heroSeat[1] + 3.4); hero.g.rotation.y = Math.PI; s.add(hero.g);
  const cup = makeCup('taro'); hero.hold(cup);
  const deskCups = ['milk', 'fruit', 'mojito', 'frappe', 'berry', 'lotus'].map((k, i) => { const c = makeCup(k, .7); c.position.set(heroSeat[0] - 2.6 + i * 1.05, 4.3, heroSeat[1] - .6); c.scale.setScalar(0); s.add(c); return c; });
  const items = ['Réviser les maths', 'Réviser la physique', 'Scroller TikTok', 'Jouer jusqu\'à 4h', 'Manger des chips', 'Fixer le plafond']; const bad = [1, 1, 0, 0, 0, 0];
  const P = { sauf: 3.7, card: 6.2, tick0: 6.9, td: .5, stamp: 10.3, out: 11.9, end: 12.9 };
  return {
    dur: 15.3, world: w,
    update(t) {
      zz.forEach(z => z && z.update(t));
      studs.forEach((c, i) => { c.reset(); c.sit(); c.body.position.y = 2.2 - 2.2 + .1; c.g.position.y = 0; c.body.rotation.x = .35; c.head.rotation.x = i % 3 === 0 ? .7 : .35 + Math.sin(t * 2 + i) * .08; c.armL.rotation.x = c.armR.rotation.x = -1.2; c.legL.rotation.x = c.legR.rotation.x = -Math.PI / 2; });
      studs.forEach(c => c.g.position.y = 1.9);
      hero.reset(); hero.g.position.y = 1.9; hero.legL.rotation.x = hero.legR.rotation.x = -Math.PI / 2; hero.body.rotation.x = -.18; hero.armL.rotation.x = -.3; hero.armL.rotation.z = -.4; hero.holdPose(1);
      hero.sipPose(Math.min(1, seg(t, 4.6, 4.9) - seg(t, 5.6, 5.9) + seg(t, P.stamp, P.stamp + .3)));
      hero.head.rotation.z = Math.sin(t * 7) * .1; hero.face(t > P.stamp ? 'grin' : 'cool');
      if (t > P.out) { hero.armL.rotation.z = -2.2 - Math.sin(t * 14) * .4; }
      deskCups.forEach((c, i) => c.scale.setScalar(.7 * easeBack(seg(t, P.tick0 + i * P.td, P.tick0 + i * P.td + .25))));
      const hx = heroSeat[0], hz = heroSeat[1] + 3.4;
      if (t < P.sauf) w.look(kf(t, [[0, [-4, 14, -21]], [P.sauf, [-2, 11.5, -17]]]), [2, 4, 6], 58);
      else if (t < P.card) w.look(kf(t, [[P.sauf, [hx - 6, 9, hz - 12]], [P.card, [hx - 2.5, 7.4, hz - 7.5]]]), [hx, 5.6, hz], 50);
      else { const p = punch(t, P.stamp, .9); w.look(kf(t, [[P.card, [hx - 2.5, 7.4, hz - 7.5]], [P.out, [hx - 4, 9, hz - 10]], [P.end, [hx - 3, 8, hz - 8.5]]]), [hx, 5.4, hz - 1.5], 52); return { zoom: p.zoom, shake: p.shake }; }
      return {};
    },
    hud(g, t) {
      vignette(g, .4);
      if (t < P.end) pill(g, '23:40 · veille du bac blanc', W / 2, 330, { size: 44, icon: moonIcon });
      caption(g, 'Toute ma ville révise pour le *bac*…', t, .3, { out: P.sauf - .05 });
      caption(g, '…sauf *moi.*', t, P.sauf + .1, { out: P.card - .05, size: 130 });
      caption(g, 'Mon programme de *révisions* :', t, P.card + .05, { out: P.out, y: 560 });
      if (t > P.card + .2 && t < P.out + .5) {
        const v = easeOut(seg(t, P.card + .2, P.card + .6)) - easeOut(seg(t, P.out, P.out + .4)); g.save(); g.translate(0, (1 - v) * 1200);
        g.fillStyle = '#fffdf6'; g.strokeStyle = '#111'; g.lineWidth = 8; g.beginPath(); g.roundRect(110, 760, 860, 860, 40); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(80,140,220,.35)'; g.lineWidth = 3; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(130, 900 + i * 110); g.lineTo(950, 900 + i * 110); g.stroke(); }
        g.strokeStyle = 'rgba(220,60,60,.5)'; g.beginPath(); g.moveTo(230, 770); g.lineTo(230, 1610); g.stroke();
        g.fillStyle = C.navy; g.font = `64px ${FONT}`; g.textAlign = 'left'; g.fillText('Programme du soir', 260, 860);
        items.forEach((it, i) => { const ti = P.tick0 + i * P.td; g.fillStyle = '#222'; g.font = `62px ${FONT}`; g.fillText(it, 260, 975 + i * 110); const u = seg(t, ti, ti + .2); if (u > 0 && bad[i]) { g.strokeStyle = '#e02424'; g.lineWidth = 16; g.lineCap = 'round'; const k = Math.min(1, u * 2), k2 = Math.max(0, u * 2 - 1); g.beginPath(); g.moveTo(140, 935 + i * 110); g.lineTo(140 + 50 * k, 935 + i * 110 + 50 * k); if (k2) { g.moveTo(190, 935 + i * 110); g.lineTo(190 - 50 * k2, 935 + i * 110 + 50 * k2); } g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(255, 955 + i * 110); g.lineTo(255 + 600 * u, 955 + i * 110); g.stroke(); } else if (u > 0) { g.strokeStyle = '#1aa34a'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(150, 955 + i * 110); g.lineTo(150 + 22 * Math.min(1, u * 2), 955 + i * 110 + 22 * Math.min(1, u * 2)); if (u > .5) g.lineTo(172 + 40 * (u - .5) * 2, 977 + i * 110 - 50 * (u - .5) * 2); g.stroke(); } });
        if (t > P.stamp) { const sv = seg(t, P.stamp, P.stamp + .18); const sc = lerp(3, 1, easeOut(sv)); g.save(); g.translate(760, 1440); g.rotate(-.25); g.scale(sc, sc); g.globalAlpha = Math.min(1, sv * 3); g.strokeStyle = '#e02424'; g.lineWidth = 14; g.beginPath(); g.roundRect(-190, -95, 380, 190, 30); g.stroke(); g.fillStyle = '#e02424'; g.textAlign = 'center'; g.font = '130px Luckiest'; g.fillText('0/20', 0, 50); g.restore(); }
        g.restore();
      }
      flash(g, punch(t, P.stamp, .9).fl * .5, '255,80,80');
      if (t > P.out && t < P.end) aura(g, t, P.out, W / 2, 1250, 'ZÉRO STRESS');
      endCard(g, t, P.end, 'Tag ton pote qui *révise* jamais', 'Bac 2027 on arrive');
    }
  };
}

// =============== V5 : tout Khzema dort… sauf nous deux ===============
function v5() {
  const w = new World(); w.night({ fog: .0035 }); w.ground(1200); const s = w.scene; const r = rng(42);
  const cell = 30, N = 2;
  const roadM = new THREE.MeshLambertMaterial({ color: '#262b40' });
  for (let k = -N - 1; k <= N; k++) { const c = k * cell + cell / 2; mesh(new THREE.BoxGeometry(9, .2, cell * (2 * N + 2)), roadM, c, .1, 0, s); mesh(new THREE.BoxGeometry(cell * (2 * N + 2), .21, 9), roadM, 0, .1, c, s); }
  const heroCell = [-2, 1], shopCell = [2, -1]; let heroHouse;
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
    if (i === shopCell[0] && j === shopCell[1]) continue;
    for (const [ox, oz] of [[-6.5, -6.5], [6.5, -6.5], [-6.5, 6.5], [6.5, 6.5]]) {
      const isHero = i === heroCell[0] && j === heroCell[1] && ox > 0 && oz > 0;
      const h = isHero ? 15 : 10 + Math.floor(r() * 3) * 5;
      const hs = makeHouse({ w: 11, d: 11, h, seed: (i + 9) * 100 + (j + 9) * 10 + ox + oz, lit: isHero ? true : false, dome: r() > .8 });
      hs.position.set(i * cell + ox, 0, j * cell + oz); hs.rotation.y = oz > 0 ? 0 : Math.PI; s.add(hs);
      if (isHero) heroHouse = hs; else if (r() > .45) w.zzz.push(makeZzz(s, new THREE.Vector3(hs.position.x, h + 1.5, hs.position.z + (oz > 0 ? 5 : -5)), i * 7 + j, 2.2));
    }
    if (r() > .4) { const p = makePalm(i * 31 + j); p.position.set(i * cell + 13, 0, j * cell + 13); s.add(p); }
  }
  for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, d = 110 + r() * 120; const hs = makeHouse({ w: 12, d: 12, h: 10 + Math.floor(r() * 3) * 5, seed: 500 + i }); hs.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); hs.rotation.y = r() * 4; s.add(hs); }
  const shop = makeShop(); shop.position.set(shopCell[0] * cell, 0, shopCell[1] * cell - 2); s.add(shop); const SU = shop.userData;
  const hp = heroHouse.position.clone(); const HH = 15;
  const hero = new Char({ face: 'smug' }); s.add(hero.g);
  const bar = barista(); s.add(bar.g); bar.g.position.set(shop.position.x + 3, .3, shop.position.z + 9); bar.g.rotation.y = -.3;
  const cupH = makeCup('milk'), cupB = makeCup('fruit'); bar.hold(cupB);
  // path
  const way = [[hp.x, hp.z + 8.5], [hp.x, 45], [45, 45], [45, 15], [shop.position.x - 2, 15], [shop.position.x - 2, shop.position.z + 10]];
  const segs = []; let total = 0; for (let i = 0; i < way.length - 1; i++) { const a = way[i], b = way[i + 1]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push([a, b, l, total]); total += l; }
  const at = d => { for (const [a, b, l, s0] of segs) if (d <= s0 + l) { const u = (d - s0) / l; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[0] - a[0], b[1] - a[1])]; } const L2 = segs[segs.length - 1]; return [L2[1][0], L2[1][1], 0]; };
  const dots = []; for (let d = 0; d < total; d += 3) { const [x, z] = at(d); const m = mesh(new THREE.BoxGeometry(2.2, .4, 2.2), new THREE.MeshBasicMaterial({ color: C.yellow }), x, .6, z, s); m.visible = false; m.userData.d = d; dots.push(m); }
  const signMat = SU.sign.material[4]; const signOn = signMat.map;
  const P = { find: 3.8, shopOn: 6.4, path: 8.4, walkEnd: 11.0, cheers: 11.6, end: 13.6 };
  return {
    dur: 16, world: w,
    update(t) {
      w.update(t); hero.reset(); bar.reset();
      // shop flicker on
      const on = t < P.shopOn ? 0 : (t < P.shopOn + .6 ? (Math.sin(t * 60) > 0 ? 1 : .15) : 1);
      signMat.color.setScalar(.12 + on * .88); SU.sg.material.opacity = .55 * on; SU.wg.material.opacity = .5 * on; SU.pool.material.opacity = .6 * on; SU.light.intensity = 90 * on; SU.glass.material.color.setScalar(.15 + .85 * on);
      dots.forEach(d => { const k = seg(t, P.path, P.path + 1.4) * total; d.visible = d.userData.d < k && t < P.cheers + 1; });
      if (t < P.path + .6) { hero.g.position.set(hp.x + 2, HH + .2, hp.z + 1); hero.g.rotation.y = -.7; hero.face('smug'); hero.armR.rotation.z = t > P.find + .4 && t < P.shopOn ? 2.6 + Math.sin(t * 12) * .3 : 0; }
      else if (t < P.walkEnd) { const d = ease(seg(t, P.path + .6, P.walkEnd)) * total; const [x, z, a] = at(d); hero.g.position.set(x, .3, z); hero.g.rotation.y = a; hero.walk(t * 14); }
      else { const [x, z] = at(total); hero.g.position.set(x, .3, z); hero.g.rotation.y = lerp(Math.PI, .9, ease(seg(t, P.walkEnd, P.walkEnd + .4))); if (!hero.held) hero.hold(cupH); cupH.scale.setScalar(easeBack(seg(t, P.walkEnd + .1, P.walkEnd + .4))); hero.holdPose(1); bar.holdPose(1); const ch = Math.sin(seg(t, P.cheers, P.cheers + .4) * Math.PI); hero.armR.rotation.x -= ch * .6; bar.armR.rotation.x -= ch * .6; hero.face('grin'); }
      bar.g.rotation.y = t > P.walkEnd ? -1.3 : -.3;
      const so = shop.position;
      if (t < P.find) { const a = t * .12; w.look([Math.sin(a) * 150, 120 - t * 6, Math.cos(a) * 150], [0, 0, 0], 50); }
      else if (t < P.shopOn) w.look(kf(t, [[P.find, [hp.x + 40, 60, hp.z + 70]], [P.shopOn - .2, [hp.x + 12, HH + 8, hp.z + 18]]]), kf(t, [[P.find, [0, 0, 0]], [P.shopOn - .2, [hp.x + 2, HH + 4, hp.z + 1]]]), 50);
      else if (t < P.path) w.look(kf(t, [[P.shopOn, [so.x - 6, 9, so.z + 17]], [P.path, [so.x - 3, 7, so.z + 17]]]), [so.x, 7, so.z], 62);
      else if (t < P.walkEnd) w.look(kf(t, [[P.path, [0, 115, 75]], [P.walkEnd, [10, 85, 55]]]), [5, 0, 0], 50);
      else { w.fill.intensity = 12; SU.wg.material.opacity = .15; SU.sg.material.opacity = .25; const p = punch(t, P.cheers, .8); w.look(kf(t, [[P.walkEnd, [so.x + 2, 6, so.z + 24]], [P.end, [so.x + 1.5, 6, so.z + 20]]]), [so.x + .5, 5, so.z + 10], 50); return { zoom: p.zoom, shake: p.shake }; }
      return {};
    },
    hud(g, t) {
      vignette(g, .5);
      if (t < P.end) pill(g, `02:${String(Math.floor(lerp(44, 55, t / P.end))).padStart(2, '0')} · ma ville`, W / 2, 330, { size: 44, icon: moonIcon });
      caption(g, 'Toute ma *ville* dort…', t, .3, { out: P.find - .05 });
      caption(g, '…sauf *moi*', t, P.find + .1, { out: P.shopOn - .05, size: 130 });
      caption(g, '…et *l\'épicier.*', t, P.shopOn + .2, { out: P.path - .05, size: 130 });
      caption(g, 'Rendez-vous à *3h* pile.', t, P.path + .1, { out: P.walkEnd });
      flash(g, punch(t, P.cheers, .8).fl * .7);
      if (t > P.walkEnd && t < P.end) caption(g, 'Les deux derniers *éveillés.*', t, P.walkEnd + .1, { size: 110 });
      if (t > P.cheers && t < P.end) aura(g, t, P.cheers + .05, W / 2, 1300, '+2000 AURA');
      endCard(g, t, P.end, 'Tag ton pote de *3h du mat*', 'Partie 2 ?');
    }
  };
}

export const SCENES = { v1, v2, v3, v4, v5 };

// =============== avatar preview ===============
export function makeMe() {
  const c = new Char({ skin: '#D9A47C', shirt: '#E9E5DC', pants: '#2b2f3a', hair: '#2a1a12', shoes: '#f4f4f4', face: 'happy', logo: false });
  const hairM = new THREE.MeshLambertMaterial({ color: '#2a1a12' }), hairM2 = new THREE.MeshLambertMaterial({ color: '#3a2618' });
  const r = rng(9);
  for (let i = 0; i < 70; i++) {
    const a = r() * Math.PI * 2, top = r();
    let x, y, z;
    if (top < .55) { x = (r() - .5) * 1.6; z = (r() - .5) * 1.6; y = 1.45 + r() * .35; }
    else { x = Math.cos(a) * .78; z = Math.sin(a) * .78; y = .9 + r() * .7; if (z > .4 && y < 1.25) continue; }
    const s = .26 + r() * .18; const m = mesh(new THREE.BoxGeometry(s, s, s), r() > .5 ? hairM : hairM2, x, y, z, c.head); m.rotation.set(r() * 3, r() * 3, r() * 3);
  }
  for (let i = 0; i < 9; i++) { const s = .24 + r() * .12; const m = mesh(new THREE.BoxGeometry(s, s, s), hairM, -.55 + i * .14, 1.32 + r() * .1, .62 + r() * .08, c.head); m.rotation.set(r(), r(), r()); }
  const earM = new THREE.MeshLambertMaterial({ color: '#111' });
  for (const x of [-.55, .5]) { const e = mesh(new THREE.CylinderGeometry(.32, .32, .12, 16), earM, x, 1.85, .1, c.head); e.rotation.x = Math.PI / 2; }
  const scarfTex = canvasTex(128, 512, (g) => { g.fillStyle = '#1c2238'; g.fillRect(0, 0, 128, 512); g.strokeStyle = '#E9E5DC'; g.lineWidth = 14; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(64, 60 + i * 120, 34, .3, 5.5); g.stroke(); } });
  const sm = new THREE.MeshLambertMaterial({ map: scarfTex });
  mesh(new THREE.BoxGeometry(2.15, .45, 1.15), sm, 0, 3.85, 0, c.body);
  mesh(new THREE.BoxGeometry(.6, 1.9, .2), sm, .45, 2.95, .6, c.body);
  return c;
}
function avatar() {
  const w = new World(); const s = w.scene; s.background = new THREE.Color('#1b1f4a');
  s.add(new THREE.HemisphereLight('#fff', '#556', 1.8)); const d = new THREE.DirectionalLight('#fff', 1.6); d.position.set(5, 10, 12); s.add(d);
  const me = makeMe(); s.add(me.g); me.g.rotation.y = -.35;
  const me2 = makeMe(); s.add(me2.g); me2.g.position.set(0, 0, 0); me2.g.visible = false;
  return { dur: 1, world: w, update(t) { w.look([0, 5.6, 9], [0, 4.4, 0], 40); return {}; }, hud(g, t) { caption(g, 'Ton avatar ?', t, -1, { y: 300 }); } };
}
SCENES.avatar = avatar;
