// Shared base: touch guards, sound, speech, saves, canvas, main loop, confetti. Games use window.Kit.
(() => {
  const css = document.createElement('style');
  css.textContent = `html,body{margin:0;height:100%;overflow:hidden;position:fixed;inset:0;overscroll-behavior:none;
    touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
    canvas,img,svg{-webkit-user-drag:none}`;
  document.head.append(css);
  for (const t of ['gesturestart', 'gesturechange', 'contextmenu', 'selectstart', 'dragstart'])
    document.addEventListener(t, e => e.preventDefault(), { passive: false });
  // Block pinch and double-tap zoom; pointer events are unaffected
  document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });

  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem('kidsgames.' + k)); } catch { return null; } },
    set(k, v) { try { localStorage.setItem('kidsgames.' + k, JSON.stringify(v)); } catch {} },
  };

  let ctx = null, master = null;
  let muted = !!store.get('muted');
  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.8;
      master.connect(comp).connect(ctx.destination);
    }
    return ctx;
  }
  function unlock() {
    const c = ac();
    if (c && c.state !== 'running') c.resume().catch(() => {});
    engine();
  }
  // iOS only unlocks audio from touchend / click / pointerup
  for (const t of ['pointerdown', 'pointerup', 'touchend', 'click']) document.addEventListener(t, unlock, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) { ctx.suspend().catch(() => {}); snd?.hush(); }
    else ctx.resume().catch(() => {});
  });

  // Every sound goes through sound.js: recorded instruments, recorded speech, sequenced music.
  // Silent until the first touch has unlocked audio and the samples are decoded.
  const here = document.currentScript.src.replace(/[^/]*$/, ''), game = (location.pathname.match(/\/games\/([a-z]+)(\.html)?$/) || [])[1]; // some hosts drop .html
  const pack = game || 'home'; let snd = null, tune = null, song = null;
  const engine = () => {
    if (!snd && ac() && window.makeSound) { snd = makeSound(ctx, master); snd.loadVoice(pack); snd.load().then(play); }
    return snd;
  };
  const live = () => ctx && ctx.state === 'running' && !muted ? engine() : null;
  const tone = o => { live()?.tone(o); }, noise = o => { live()?.noise(o); }, say = t => live()?.say(t);
  const sfx = Object.fromEntries(['tap', 'pop', 'ding', 'snap', 'whoosh', 'oops', 'win', 'horn'].map(k => [k, () => { live()?.sfx[k](); }]));
  // Music: name a tune from songs.js; it starts when it can and keeps going until another is named
  function play() { if (song?.id === tune) return; song?.stop(); song = null; if (tune && window.SONGS?.[tune] && snd?.bank.shaker?.[2]) { song = snd.song(SONGS[tune]); song.id = tune; song.start(); } }
  function music(id) { tune = id; if (snd) play(); }
  addEventListener('load', () => window.makeSound?.preload(pack));
  for (const f of ['sound.js', 'songs.js']) if (!document.querySelector(`script[src$="${f}"]`)) { const e = document.createElement('script'); e.src = here + f; e.async = false; document.head.append(e); }
  function setMuted(m) {
    muted = m; store.set('muted', m);
    if (master) master.gain.value = m ? 0 : 0.8;
    if (m) snd?.hush();
  }

  // Full-screen canvas drawn in CSS pixels; onResize(w,h) is called once up front
  function canvas(el, onResize) {
    const g = el.getContext('2d');
    const fit = () => {
      const r = Math.min(window.devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
      el.width = Math.round(w * r); el.height = Math.round(h * r);
      el.style.width = w + 'px'; el.style.height = h + 'px';
      g.setTransform(r, 0, 0, r, 0, 0);
      onResize?.(w, h);
    };
    addEventListener('resize', fit); fit();
    return g;
  }
  // fn(dt seconds, total seconds); stops in the background, dt capped at 0.05
  function loop(fn) {
    let last = 0, total = 0;
    requestAnimationFrame(function f(now) {
      requestAnimationFrame(f);
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
      if (document.hidden) return;
      total += dt; fn(dt, total);
    });
  }

  // Confetti: on top of everything, never blocks touch
  let cv, cg, bits = [], running = false;
  function confetti(x = innerWidth / 2, y = innerHeight / 3, { n = 90, colors = ['#ff5a5f', '#ffc93c', '#2ec4b6', '#3a86ff', '#ff8fab', '#ffffff'] } = {}) {
    if (!cv) {
      cv = document.createElement('canvas');
      cv.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999';
      document.body.append(cv); cg = canvas(cv);
    }
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, s = 200 + Math.random() * 500;
      bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 250, r: Math.random() * 6, vr: Math.random() * 12 - 6, w: 7 + Math.random() * 9, c: colors[i % colors.length], life: 1.8 + Math.random() });
    }
    if (bits.length > 500) bits = bits.slice(-500);
    if (running) return; running = true;
    let last = performance.now();
    requestAnimationFrame(function f(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      cg.clearRect(0, 0, innerWidth, innerHeight);
      bits = bits.filter(b => (b.life -= dt) > 0);
      for (const b of bits) {
        b.vy += 900 * dt; b.vx *= 0.985; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
        cg.save(); cg.translate(b.x, b.y); cg.rotate(b.r); cg.globalAlpha = Math.min(1, b.life * 2);
        cg.fillStyle = b.c; cg.fillRect(-b.w / 2, -b.w / 4 * Math.abs(Math.cos(b.r * 2)) - 1, b.w, b.w / 2 * Math.abs(Math.cos(b.r * 2)) + 2); cg.restore();
      }
      if (bits.length) requestAnimationFrame(f); else running = false;
    });
  }

  addEventListener('message', e => { if (e.data?.kidsgames === 'mute') setMuted(!!e.data.value); });
  window.Kit = { store, get ctx() { return ac(); }, get out() { ac(); return master; }, get muted() { return muted; }, setMuted, tone, noise, sfx, say, music, get snd() { return live(); }, cry(k) { return live()?.cry(k); }, canvas, loop, confetti,
    praise() { const p = ['太棒了！', '真厉害！', '做得好！', '你真行！', '哇，成功啦！']; Kit.say(p[Math.random() * p.length | 0]); } };
})();
