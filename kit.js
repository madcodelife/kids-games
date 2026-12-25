// 公共底座：触控防误触、声音、中文语音、存档、画布、主循环、撒花。游戏里用 window.Kit。
(() => {
  const css = document.createElement('style');
  css.textContent = `html,body{margin:0;height:100%;overflow:hidden;position:fixed;inset:0;overscroll-behavior:none;
    touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
    canvas,img,svg{-webkit-user-drag:none}`;
  document.head.append(css);
  for (const t of ['gesturestart', 'gesturechange', 'contextmenu', 'selectstart', 'dragstart'])
    document.addEventListener(t, e => e.preventDefault(), { passive: false });
  // 双指缩放、双击放大都拦掉；pointer 事件不受影响
  document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });

  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem('kidsgames.' + k)); } catch { return null; } },
    set(k, v) { try { localStorage.setItem('kidsgames.' + k, JSON.stringify(v)); } catch {} },
  };

  let ctx = null, master = null, noiseBuf = null, speechReady = false;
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
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return ctx;
  }
  function unlock() {
    const c = ac();
    if (c && c.state !== 'running') c.resume().catch(() => {});
    if (!speechReady && window.speechSynthesis) {
      speechReady = true;
      try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch {}
    }
  }
  // iOS 只认 touchend / click / pointerup 里的解锁
  for (const t of ['pointerdown', 'pointerup', 'touchend', 'click']) document.addEventListener(t, unlock, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) { ctx.suspend().catch(() => {}); try { speechSynthesis.cancel(); } catch {} }
    else ctx.resume().catch(() => {});
  });

  // 单音：freq 起始频率，to 滑到的频率，t 延迟秒，d 时长
  function tone({ freq = 440, to, type = 'sine', t = 0, d = 0.2, v = 0.25, a = 0.008 } = {}) {
    if (!ac() || ctx.state !== 'running') return;
    const s = ctx.currentTime + t, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, s);
    if (to) o.frequency.exponentialRampToValueAtTime(Math.max(1, to), s + d);
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(v, s + a);
    g.gain.exponentialRampToValueAtTime(0.0001, s + a + d);
    o.connect(g).connect(master); o.start(s); o.stop(s + a + d + 0.05);
  }
  function noise({ t = 0, d = 0.3, v = 0.2, freq = 1200, to, q = 0.8, type = 'bandpass' } = {}) {
    if (!ac() || ctx.state !== 'running') return;
    const s = ctx.currentTime + t, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    n.buffer = noiseBuf; n.loop = true; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(freq, s); if (to) f.frequency.exponentialRampToValueAtTime(to, s + d);
    g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
    n.connect(f).connect(g).connect(master); n.start(s, Math.random()); n.stop(s + d + 0.05);
  }
  const sfx = {
    tap: () => tone({ freq: 520, to: 780, d: 0.07, v: 0.18, type: 'triangle' }),
    pop: () => tone({ freq: 300, to: 900, d: 0.09, v: 0.25 }),
    ding: () => { tone({ freq: 1047, d: 0.35, v: 0.2 }); tone({ freq: 1568, d: 0.5, v: 0.12, t: 0.06 }); },
    snap: () => { noise({ d: 0.05, v: 0.3, freq: 2500 }); tone({ freq: 220, to: 160, d: 0.09, v: 0.3, type: 'triangle' }); },
    whoosh: () => noise({ d: 0.45, v: 0.25, freq: 400, to: 2400 }),
    oops: () => tone({ freq: 330, to: 220, d: 0.28, v: 0.16, type: 'triangle' }), // 温和的“不对哦”
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone({ freq: f, t: i * 0.1, d: 0.35, v: 0.2, type: 'triangle' })),
    horn: () => { for (const f of [370, 466]) tone({ freq: f, d: 0.35, v: 0.12, type: 'sawtooth' }); },
  };

  // 中文语音。新的一句会打断旧的；没有语音的设备上静默跳过
  let voice = null;
  const pick = () => {
    const vs = window.speechSynthesis ? speechSynthesis.getVoices().filter(v => /^zh[-_]CN/i.test(v.lang)) : [];
    voice = vs.find(v => /premium|enhanced|增强|优质/i.test(v.name)) || vs.find(v => /tingting|婷婷/i.test(v.name)) || vs[0] || null;
  };
  if (window.speechSynthesis) { pick(); speechSynthesis.addEventListener?.('voiceschanged', pick); }
  function say(text, { rate = 0.95, pitch = 1.15 } = {}) {
    if (muted || !window.speechSynthesis) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN'; if (voice) u.voice = voice; u.rate = rate; u.pitch = pitch;
      speechSynthesis.speak(u);
    } catch {}
  }
  function setMuted(m) {
    muted = m; store.set('muted', m);
    if (master) master.gain.value = m ? 0 : 0.8;
    if (m) try { speechSynthesis.cancel(); } catch {}
  }

  // 全屏画布，按 CSS 像素作图；onResize(w,h) 会先调一次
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
  // fn(dt秒, 总秒)；切到后台自动停，dt 上限 0.05
  function loop(fn) {
    let last = 0, total = 0;
    requestAnimationFrame(function f(now) {
      requestAnimationFrame(f);
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
      if (document.hidden) return;
      total += dt; fn(dt, total);
    });
  }

  // 撒花：盖在最上层，不挡触控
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
  window.Kit = { store, get ctx() { return ac(); }, get out() { ac(); return master; }, get muted() { return muted; }, setMuted, tone, noise, sfx, say, canvas, loop, confetti,
    praise() { const p = ['太棒了！', '真厉害！', '做得好！', '你真行！', '哇，成功啦！']; Kit.say(p[Math.random() * p.length | 0]); } };
})();
