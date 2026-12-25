// Shared sound: recorded instruments, a small room, a tiny sequencer and recorded speech.
// makeSound(ctx, dest) works with both a live and an offline AudioContext.
(() => {
  const base = document.currentScript.src.replace(/[^/]*$/, '');
  const NOTE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  const midi = s => typeof s === 'number' ? s : NOTE[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' && s.length > 2 ? -1 : 0) + 12 * (+s.slice(-1) + 1);
  let raw = null;
  const fetchPack = () => raw ||= Promise.all([fetch(base + 'audio/inst.json').then(r => r.json()), fetch(base + 'audio/inst.bin').then(r => r.arrayBuffer())]);
  const voices = {}, fetchVoice = id => voices[id] ||= Promise.all([fetch(base + `audio/voice-${id}.json`).then(r => r.json()), fetch(base + `audio/voice-${id}.bin`).then(r => r.arrayBuffer())]);
  const decode = (c, b) => new Promise((ok, no) => { const p = c.decodeAudioData(b, ok, no); p?.catch?.(no); });
  // Encoders add a little silence in front; find where the note really starts
  const onset = b => { const d = b.getChannelData(0); let m = 0; for (let i = 0; i < d.length; i += 4) m = Math.max(m, Math.abs(d[i])); for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > m * .02) return Math.max(0, i / b.sampleRate - .002); return 0; };

  function makeSound(c, dest) {
    const S = { bank: {}, ready: null }, gain = (v, to) => { const g = c.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
    // master: gentle limiter, nothing piercing on top
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 5; lim.attack.value = .004; lim.release.value = .22; const air = c.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 5200; air.gain.value = -5; air.connect(lim).connect(dest);
    // a small wooden room
    const ir = c.createBuffer(2, c.sampleRate * 1.3 | 0, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let l = 0; for (let i = 0; i < d.length; i++) { const t = i / c.sampleRate, k = .12 + .5 * Math.min(1, t * 2); l += (Math.random() * 2 - 1 - l) * (1 - k); d[i] = l * Math.exp(-t * 5.2) * Math.min(1, t * 90); } }
    const room = c.createConvolver(); room.buffer = ir; room.connect(gain(.85, air));
    S.fx = gain(1, air); S.fx.connect(gain(.2, room)); S.mus = gain(1.05); S.duck = gain(1, air); S.mus.connect(S.duck); S.duck.connect(gain(.42, room)); S.voice = gain(1, lim);
    S.load = () => S.ready ||= fetchPack().then(async ([idx, bin]) => { await Promise.all(Object.entries(idx).flatMap(([k, l]) => { S.bank[k] = []; return l.map(async ([o, n, m], i) => { const b = await decode(c, bin.slice(o, o + n)); S.bank[k][i] = { b, m, t0: onset(b) }; }); })); return S; });
    // one note. n: midi number or name ('c5'); percussion takes an index
    S.play = (inst, n = 0, { v = .5, t = 0, at, d, out = S.fx, pan = 0, rate = 1, cut } = {}) => {
      const l = S.bank[inst]; if (!l?.length || l.includes(undefined)) return; const perc = l[0].m == null; let q, r = rate;
      if (perc) q = l[(typeof n === 'number' ? n : 0) % l.length]; else { const m = midi(n); q = l.reduce((a, b) => Math.abs(b.m - m) < Math.abs(a.m - m) ? b : a); r *= 2 ** ((m - q.m) / 12); }
      const s = at ?? c.currentTime + t, o = c.createBufferSource(), g = c.createGain(); o.buffer = q.b; o.playbackRate.value = r; g.gain.setValueAtTime(v, s); if (d) g.gain.setTargetAtTime(0, s + d, .07);
      let x = o; if (cut) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; x = o.connect(f); } x = x.connect(g); if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; x = x.connect(p); } x.connect(out); o.start(s, q.t0); if (d) o.stop(s + d + .5);
    };
    // breathy air: brown-ish noise through a soft band
    let nb; const noiseBuf = () => { if (!nb) { nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nb.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) d[i] = (l += (Math.random() * 2 - 1 - l) * .22) * 2.2; } return nb; };
    S.air = ({ t = 0, at, d = .3, v = .1, f = 900, to, a = .03, q = .5, out = S.fx } = {}) => { const s = at ?? c.currentTime + t, n = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); n.buffer = noiseBuf(); n.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, s); if (to) b.frequency.exponentialRampToValueAtTime(to, s + d); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + a); g.gain.setTargetAtTime(0, s + Math.max(a, d * .55), d * .2); n.connect(b).connect(g).connect(out); n.start(s, Math.random()); n.stop(s + d * 2 + .1); };
    // steam or horn chord: soft pipes with a little breath
    S.pipe = (notes, { t = 0, at, d = .6, v = .08, bend = .97, breath = .5, cut = 1500 } = {}) => { const s = at ?? c.currentTime + t, g = c.createGain(), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .07); g.gain.setValueAtTime(v, s + d); g.gain.setTargetAtTime(0, s + d, .09); f.connect(g).connect(S.fx);
      for (const [i, n] of notes.entries()) { const hz = 440 * 2 ** ((midi(n) - 69) / 12); for (const [h, a] of [[1, 1], [2, .22], [3, .07]]) { const o = c.createOscillator(), k = c.createGain(); k.gain.value = a / notes.length; o.frequency.setValueAtTime(hz * h * bend, s); o.frequency.setTargetAtTime(hz * h * (1 + (i - 1) * .0016), s, .05); o.frequency.setTargetAtTime(hz * h * .97, s + d, .12); o.connect(k).connect(f); o.start(s); o.stop(s + d + .7); } if (breath) S.air({ at: s, d: d * 1.1, v: v * breath, f: hz * 2, q: 2.4, a: .05 }); } };

    // a note that glides: slide whistle on a real flute, or a rubbery marimba
    S.slide = (inst, n0, n1, { v = .3, t = 0, d = .3, cut = 1800 } = {}) => {
      const l = S.bank[inst]; if (!l?.length || l.includes(undefined)) return; const m = (midi(n0) + midi(n1)) / 2, q = l.reduce((a, b) => Math.abs(b.m - m) < Math.abs(a.m - m) ? b : a), s = c.currentTime + t, o = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
      o.buffer = q.b; o.playbackRate.setValueAtTime(2 ** ((midi(n0) - q.m) / 12), s); o.playbackRate.exponentialRampToValueAtTime(2 ** ((midi(n1) - q.m) / 12), s + d); f.type = 'lowpass'; f.frequency.value = cut; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .012); g.gain.setTargetAtTime(0, s + d, .06); o.connect(f).connect(g).connect(S.fx); o.start(s, q.t0); o.stop(s + d + .5);
    };
    // The games describe effects as plain tones and noises; play each one on the closest instrument
    const m4 = f => 69 + 12 * Math.log2(f / 440);
    S.tone = ({ freq = 440, to, type = 'sine', t = 0, d = .2, v = .25 } = {}) => {
      const a = m4(freq), z = to ? m4(to) : a, w = Math.min(.55, v * 1.9);
      if (Math.min(a, z) < 45 && d < .35) return S.play('soft', d < .12 ? 1 : 0, { v: Math.min(.6, v * 2.2), t, cut: 1000 });
      if (Math.abs(a - z) > 2.2) return d <= .16 ? S.slide('marimba', a, z, { v: w, t, d }) : S.slide('flute', Math.max(a, 58), Math.max(z, 58), { v: w * .8, t, d });
      if (type === 'square' || type === 'sawtooth') return d < .07 ? S.play('wood', a > 72 ? 2 : 1, { v: w * .7, t }) : S.pipe([Math.round(a)], { t, d, v: v * .9, breath: .1, cut: 1300 });
      const n = Math.round(a); if (n >= 84) S.play('glock', n, { v: w * .75, t }); else if (d >= .5) S.play('harp', n, { v: w, t }); else S.play('marimba', n, { v: w, t });
    };
    S.noise = ({ t = 0, d = .3, v = .2, freq = 1200, to } = {}) => {
      if (d < .1) return freq > 2000 ? S.play('shaker', 0, { v: v * 1.2, t }) : S.play('soft', 2, { v: v * 1.5, t });
      const k = f => Math.max(160, Math.min(2000, f * .7)); S.air({ t, d, v: v * .75, f: k(freq), to: to && k(to), a: Math.min(.08, d * .25), q: .6 });
    };
    // Friendly instrument calls for the animals
    const CRY = {
      cow: () => S.pipe(['c3', 'g3'], { d: .75, v: .16, bend: .9, breath: .1, cut: 520 }), sheep: () => { for (let i = 0; i < 4; i++) S.play('flute', 'e5', { v: .16, t: i * .11, d: .07, cut: 1500 }); },
      duck: () => { for (const t of [0, .17]) S.slide('flute', 'a4', 'f4', { v: .3, t, d: .08, cut: 1200 }); }, cat: () => { S.slide('flute', 'd5', 'a5', { v: .24, d: .17 }); S.slide('flute', 'a5', 'c5', { v: .24, t: .19, d: .3 }); },
      dog: () => { for (const t of [0, .21]) S.slide('flute', 'e4', 'g3', { v: .4, t, d: .09, cut: 1100 }); }, pig: () => { for (const t of [0, .17]) S.slide('flute', 'g3', 'c4', { v: .36, t, d: .1, cut: 900 }); },
      bird: () => { for (const [t, n] of [[0, 'c7'], [.11, 'e7'], [.24, 'd7']]) S.play('flute', n, { v: .12, t, d: .07 }); }, frog: () => { for (const t of [0, .15, .3]) S.slide('marimba', 'c4', 'g4', { v: .36, t, d: .08 }); },
      owl: () => { S.play('flute', 'g4', { v: .3, d: .2, cut: 1000 }); S.play('flute', 'e4', { v: .3, t: .32, d: .5, cut: 1000 }); }, monkey: () => { for (const t of [0, .13, .26]) S.slide('flute', 'c5', 'g5', { v: .22, t, d: .08 }); },
      whale: () => { S.slide('flute', 'c4', 'a4', { v: .34, d: .9, cut: 900 }); S.slide('flute', 'a4', 'd4', { v: .32, t: .95, d: 1, cut: 900 }); },
    };
    CRY.chick = CRY.bird; CRY.penguin = CRY.duck; S.cry = k => CRY[k] ? (CRY[k](), true) : (S.play('marimba', 'e5', { v: .34, d: .1 }), S.play('marimba', 'g5', { v: .36, t: .13, d: .25 }), false);

    // Sequencer. A song is { bpm, swing, bars: [{ chord, mel, lead, ... }] }, looped
    const CH = { C: ['c', 'e', 'g'], Am: ['a', 'c', 'e'], F: ['f', 'a', 'c'], G: ['g', 'b', 'd'], Dm: ['d', 'f', 'a'], Em: ['e', 'g', 'b'] };
    const near = (n, lo) => { let m = NOTE[n]; while (m < lo) m += 12; return m; };
    S.song = song => { const beat = 60 / song.bpm, len = beat * 4, h = (k = .012) => (Math.random() - .5) * k, w = (v, k = .16) => v * (1 + (Math.random() - .5) * k); let bar = 0, next = 0, timer = 0;
      const K = song.key || 0, put = (b, s) => { const o = S.mus, ch = CH[b.chord], L = b.level ?? 1; if (b.mel) { let p = 0; for (const x of b.mel.split(' ')) { const [n, q] = x.split(':'); if (n !== 'r') { const at = Math.max(s, s + (p + (p % 1 === .5 ? song.swing || 0 : 0)) * beat + h()), v = w(p % 2 ? .5 : .6) * (b.mv || 1) * (song.mv || 1); S.play(b.lead || song.lead || 'marimba', midi(n) + K, { at, v, out: o, pan: -.12 }); if (b.dbl) S.play(b.dbl, midi(n) + K + (b.up ?? 12), { at: at + .004, v: v * .3, out: o, pan: .2 }); } p += +q; } }
        const root = near(ch[0], 36) + (K > 4 ? K - 12 : K), hi = ch.map(n => near(n, 55) + (K > 4 ? K - 12 : K)).sort((a, c) => a - c); if (b.bass !== 0) { S.play('marimba', root + 12, { at: s + h(), v: w(.42) * L, out: o, cut: 900 }); S.play('marimba', near(ch[2], 43) + (K > 4 ? K - 12 : K), { at: s + beat * 2 + h(), v: w(.32) * L, out: o, cut: 900 }); }
        if (b.arp !== 0) [0, 1, 2, 1, 0, 1, 2, 1].forEach((k, i) => { if (b.thin && i % 2) return; S.play('harp', hi[k] + (b.arpUp || 0), { at: s + (i / 2 + (i % 2 ? (song.swing || 0) : 0)) * beat + h(.02), v: w(i ? .15 : .22) * L, out: o, pan: .28 }); });
        if (b.perc) { for (let i = 0; i < 8; i++) if (i % 2) S.play('shaker', i >> 1, { at: s + (i / 2 + (song.swing || 0)) * beat + h(), v: w(.07) * b.perc, out: o, pan: -.35 }); for (const [p, k, v] of [[0, 0, .2], [1.5, 1, .1], [2, 1, .15], [3.5, 2, .09]]) S.play('soft', k, { at: s + p * beat + h(), v: w(v) * b.perc, out: o, pan: .1 }); } };
      const me = { step(until) { while (next < until) { put(song.bars[bar % song.bars.length], next); bar++; next += len; } }, start() { if (timer) return; next = c.currentTime + .15; const go = () => { if (c.state !== 'running') return; if (next < c.currentTime - .1) next = c.currentTime + .1; me.step(c.currentTime + 1.2); }; go(); timer = setInterval(go, 350); }, stop() { clearInterval(timer); timer = 0; }, render(sec) { next = .1; me.step(sec); } }; return me; };
    S.duckFor = sec => { const g = S.duck.gain, t = c.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(.38, t, .08); g.setTargetAtTime(1, t + sec, .35); };

    // Recorded speech: one clip at a time, music steps back while it plays. Unknown lines stay silent
    let vo = null, cur = null; let wait = null; S.loadVoice = id => fetchVoice(id).then(([v, b]) => { vo = { v, b, c: {} }; if (wait && c.currentTime - wait[1] < 5) S.say(wait[0]); wait = null; }).catch(() => {});
    S.hush = () => { wait = null; S.sayId = (S.sayId || 0) + 1; if (!cur) return; const { o, g } = cur; cur = null; g.gain.setTargetAtTime(0, c.currentTime, .03); try { o.stop(c.currentTime + .2); } catch {} };
    const bare = t => t.replace(/10|\d/g, d => '零一二三四五六七八九十'[d]).replace(/[，、：！？。…—\s“”]/g, '');
    const find = text => { const k = vo.k ||= Object.fromEntries(Object.keys(vo.v).map(t => [bare(t), t])), one = k[bare(text)]; if (one) return [one]; const parts = (text.match(/[^，、：！？。]+[，、：！？。]*/g) || []), out = []; for (let i = 0; i < parts.length;) { let n = parts.length; while (n > i && !k[bare(parts.slice(i, n).join(''))]) n--; if (n === i) return null; out.push(k[bare(parts.slice(i, n).join(''))]); i = n; } return out; };
    S.missing = [];
    S.say = text => { if (!text) return false; if (!vo) { wait = [text, c.currentTime]; return false; } const l = find(text); S.hush(); if (!l?.length) { S.missing.push(text); return false; } const id = S.sayId = (S.sayId || 0) + 1;
      Promise.all(l.map(t => { const q = vo.v[t]; return vo.c[t] ||= decode(c, vo.b.slice(q[0], q[0] + q[1])); })).then(bs => { if (id !== S.sayId || c.state !== 'running') return; const g = gain(1, S.voice), os = []; let at = c.currentTime + .01; for (const b of bs) { const o = c.createBufferSource(); o.buffer = b; o.connect(g); o.start(at); at += b.duration - .06; os.push(o); } const me = cur = { g, o: { stop: t => os.forEach(o => { try { o.stop(t); } catch {} }) } }; os.at(-1).onended = () => { if (cur === me) cur = null; }; S.duckFor(at - c.currentTime); }); return true; };

    // Everyday sounds, all wood, bells and strings
    S.sfx = {
      tap: () => { S.play('soft', 1, { v: .8 }); S.play('marimba', 'c5', { v: .3, t: .01, d: .12 }); },
      pop: () => { S.play('marimba', 'e5', { v: .4, d: .08 }); S.play('marimba', 'a5', { v: .48, t: .06, d: .3 }); },
      ding: () => { S.play('glock', 'e6', { v: .3 }); S.play('harp', 'c5', { v: .5 }); S.play('glock', 'g6', { v: .26, t: .1 }); },
      snap: () => { S.play('wood', 1, { v: .5 }); S.play('soft', 2, { v: .5, t: .05 }); },
      whoosh: () => S.air({ d: .5, v: .16, f: 350, to: 1500, a: .12 }),
      oops: () => { S.play('marimba', 'e4', { v: .32, d: .16, cut: 1400 }); S.play('marimba', 'c4', { v: .34, t: .15, d: .3, cut: 1400 }); },
      win: () => { ['c4', 'g4', 'c5', 'e5', 'g5', 'c6'].forEach((n, i) => S.play('harp', n, { v: .26, t: i * .075 })); ['c5', 'e5', 'g5'].forEach((n, i) => S.play('marimba', n, { v: .36, t: .5 + i * .012 })); S.play('glock', 'c6', { v: .16, t: .52 }); S.play('glock', 'e6', { v: .13, t: .68 }); },
      horn: () => { for (const t of [0, .2]) for (const n of ['f4', 'a4']) S.play('flute', n, { v: .3, t, d: t ? .26 : .1, cut: 2200 }); },
    };
    return S;
  }
  window.makeSound = makeSound; makeSound.midi = midi; makeSound.preload = id => { fetchPack().catch(() => { raw = null; }); fetchVoice(id).catch(() => { delete voices[id]; }); };
})();
