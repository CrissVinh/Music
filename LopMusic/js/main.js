/* =========================================================
   Lớp Nhạc Thầy Tường – main.js
   ========================================================= */

/* ---------------------------------------------------------
   CẤU HÌNH – chỉnh thông tin tại đây
   --------------------------------------------------------- */
const ALL = ["Organ", "Piano", "Guitar"];
const KEYS_ONLY = ["Organ", "Piano"];

const CONFIG = {
  phone: "0339 016 503",
  zalo: "0339016503",
  facebook: "",       // VD: "https://facebook.com/lopnhacthaytuong"
  /* Nhận đăng ký vào Google Sheets: dán link Web App (Apps Script) vào đây.
     Xem hướng dẫn trong file HUONG-DAN-NHAN-DANG-KY.md */
  formEndpoint: "",
  /* Lịch học – mỗi buổi 60 phút, "times" là giờ bắt đầu */
  schedule: [
    { day: 1, label: "Thứ 2", times: [17, 18, 19, 20], courses: ALL },
    { day: 2, label: "Thứ 3", times: [19, 20], courses: ALL },
    { day: 3, label: "Thứ 4", times: [17, 18, 19, 20], courses: ALL },
    { day: 4, label: "Thứ 5", times: [19, 20], courses: ALL },
    { day: 5, label: "Thứ 6", times: [17, 18, 19, 20], courses: ALL },
    { day: 6, label: "Thứ 7", times: [7, 8, 9, 10, 16, 17, 18, 19, 20], courses: KEYS_ONLY, isNew: true },
    { day: 0, label: "Chủ nhật", times: [7, 8, 9, 10, 16, 17, 18, 19, 20], courses: KEYS_ONLY, isNew: true },
  ],
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const phoneDigits = CONFIG.phone.replace(/\D/g, "");

/* ---------- Loader ---------- */
const hideLoader = () => $("#loader")?.classList.add("is-hidden");
window.addEventListener("load", () => setTimeout(hideLoader, 400));
setTimeout(hideLoader, 2500);

/* ---------- Header, progress, back-to-top ---------- */
const header = $("#header");
const progress = $("#scrollProgress");
const toTop = $("#toTop");
function onScroll() {
  const y = window.scrollY;
  header.classList.toggle("is-scrolled", y > 30);
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  toTop.classList.toggle("is-visible", y > 700);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

/* ---------- Mobile menu ---------- */
const burger = $("#burger");
const nav = $("#nav");
function setMenu(open) {
  nav.classList.toggle("is-open", open);
  burger.classList.toggle("is-open", open);
  burger.setAttribute("aria-expanded", open);
}
burger.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
$$("#nav a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

/* ---------- Active nav link ---------- */
const navLinks = $$(".nav__link");
const sectionObserver = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (e.isIntersecting) navLinks.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === "#" + e.target.id));
  }),
  { rootMargin: "-45% 0px -50% 0px" }
);
navLinks.forEach((l) => { const sec = $(l.getAttribute("href")); if (sec) sectionObserver.observe(sec); });

/* ---------- Reveal on scroll ---------- */
const revealObserver = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); revealObserver.unobserve(e.target); }
  }),
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);
$$("[data-reveal]").forEach((el) => revealObserver.observe(el));

/* ---------- Counters ---------- */
const countObserver = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target, target = +el.dataset.count, t0 = performance.now();
    const tick = (t) => {
      const p = Math.min((t - t0) / 1400, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    countObserver.unobserve(el);
  }),
  { threshold: 0.6 }
);
$$("[data-count]").forEach((el) => countObserver.observe(el));

/* ---------- Rotating word ---------- */
(function rotator() {
  const el = $("#rotator");
  const words = ["Organ", "Piano", "Guitar"];
  let w = 0, i = words[0].length, deleting = false;
  function step() {
    if (!deleting) {
      i++;
      if (i > words[w].length) { deleting = true; return setTimeout(step, 1800); }
    } else {
      i--;
      if (i === 0) { deleting = false; w = (w + 1) % words.length; }
    }
    el.textContent = words[w].slice(0, i);
    setTimeout(step, deleting ? 70 : 120);
  }
  if (!reduceMotion) setTimeout(step, 2500);
})();

/* ---------- Floating music notes (hero) ---------- */
(function heroNotes() {
  const canvas = $("#notesCanvas");
  const ctx = canvas.getContext("2d");
  const hero = $(".hero");
  const glyphs = ["♪", "♫", "♬", "♩"];
  const colors = ["#ffc93c", "#ffffff", "#7dd3fc", "#fbbf24"];
  let notes = [], w = 0, h = 0, running = true;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function make(x, y, burst = false) {
    return {
      x: x ?? Math.random() * w, y: y ?? h + 30,
      size: 14 + Math.random() * 26,
      speed: burst ? 1.2 + Math.random() * 2 : 0.25 + Math.random() * 0.7,
      sway: Math.random() * Math.PI * 2, swaySpeed: 0.005 + Math.random() * 0.015,
      vx: burst ? (Math.random() - 0.5) * 3 : 0, rot: (Math.random() - 0.5) * 0.6,
      alpha: burst ? 1 : 0.15 + Math.random() * 0.35, life: burst ? 1 : null,
      glyph: glyphs[(Math.random() * glyphs.length) | 0], color: colors[(Math.random() * colors.length) | 0],
    };
  }
  function init() {
    resize();
    notes = Array.from({ length: Math.round(Math.min(w, 1400) / 45) }, () => { const n = make(); n.y = Math.random() * h; return n; });
  }
  function draw() {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    for (let i = notes.length - 1; i >= 0; i--) {
      const n = notes[i];
      n.sway += n.swaySpeed; n.y -= n.speed; n.x += Math.sin(n.sway) * 0.4 + n.vx; n.vx *= 0.98;
      if (n.life !== null) {
        n.life -= 0.012; n.alpha = Math.max(n.life, 0);
        if (n.life <= 0) { notes.splice(i, 1); continue; }
      } else if (n.y < -40) Object.assign(n, make());
      ctx.save();
      ctx.globalAlpha = n.alpha; ctx.translate(n.x, n.y); ctx.rotate(n.rot + Math.sin(n.sway) * 0.2);
      ctx.fillStyle = n.color; ctx.font = `${n.size}px "Segoe UI Symbol", "Noto Music", serif`;
      ctx.fillText(n.glyph, 0, 0);
      ctx.restore();
    }
    requestAnimationFrame(draw);
  }
  init();
  if (reduceMotion) { draw(); running = false; return; }
  draw();
  window.addEventListener("resize", init);
  hero.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button")) return;
    const r = hero.getBoundingClientRect();
    for (let i = 0; i < 10; i++) notes.push(make(e.clientX - r.left, e.clientY - r.top, true));
  });
  new IntersectionObserver(([e]) => {
    const was = running; running = e.isIntersecting;
    if (running && !was) draw();
  }).observe(hero);
})();

/* ---------- Hero parallax & tilt cards ---------- */
if (!reduceMotion && matchMedia("(pointer: fine)").matches) {
  const frame = $(".photo-frame");
  $(".hero").addEventListener("mousemove", (e) => {
    frame.style.setProperty("--px", `${(e.clientX / innerWidth - 0.5) * 18}px`);
    frame.style.setProperty("--py", `${(e.clientY / innerHeight - 0.5) * 18}px`);
  });
  $$("[data-tilt]").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-6px)`;
    });
    card.addEventListener("mouseleave", () => (card.style.transform = ""));
  });
}

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("is-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("is-show"), 2800);
}

/* =========================================================
   ÂM THANH – dùng mẫu âm thật (sample) + dự phòng tổng hợp
   ========================================================= */
const Sound = (function () {
  let ctx, master, drumBus, analyser, noiseBuf;
  const buffers = {};
  const loading = {};
  const listeners = [];
  const SETS = {
    piano:   { gain: 1.5, attack: 0.002, release: 0.35 },
    epiano:  { gain: 1.3, attack: 0.002, release: 0.45 },
    organ:   { gain: 1.0, attack: 0.015, release: 0.08, loop: [1.4, 2.8] },
    strings: { gain: 0.9, attack: 0.09, release: 0.6, loop: [1.0, 2.8] },
    guitar:  { gain: 1.1, attack: 0.001, release: 0.08 },
  };

  function context() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
      master = ctx.createGain(); master.gain.value = 3.6;
      drumBus = ctx.createGain(); drumBus.gain.value = 0.55;
      analyser = ctx.createAnalyser(); analyser.fftSize = 512;
      master.connect(comp); drumBus.connect(comp);
      comp.connect(analyser).connect(ctx.destination);
      listeners.forEach((fn) => fn());
    }
    return ctx;
  }
  function unlock() { const c = context(); if (c.state === "suspended") c.resume(); return c; }

  function load(name) {
    if (buffers[name]) return Promise.resolve(buffers[name]);
    if (loading[name]) return loading[name];
    loading[name] = new Promise((resolve, reject) => {
      const decode = async () => {
        const c = context();
        const data = (window.LTT_SAMPLES || {})[name];
        if (!data) return reject(new Error("Không có dữ liệu " + name));
        const out = {};
        await Promise.all(Object.entries(data).map(([midi, url]) => {
          const bin = atob(url.slice(url.indexOf(",") + 1));
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          return new Promise((res, rej) => c.decodeAudioData(bytes.buffer, (b) => { out[midi] = b; res(); }, rej));
        }));
        buffers[name] = out;
        delete window.LTT_SAMPLES[name];
        resolve(out);
      };
      if (window.LTT_SAMPLES && window.LTT_SAMPLES[name]) return decode();
      const s = document.createElement("script");
      s.src = `assets/sounds/${name}.js`;
      s.async = true;
      s.onload = () => decode().catch(reject);
      s.onerror = () => { delete loading[name]; reject(new Error("Không tải được " + name)); };
      document.head.appendChild(s);
    });
    return loading[name];
  }
  const ready = (name) => !!buffers[name];

  /* Phát một nốt. Trả về đối tượng có release() */
  function play(name, midi, { velocity = 1, when } = {}) {
    const c = context();
    const t = when ?? c.currentTime;
    const set = buffers[name];
    if (!set) return synth(name, midi, velocity, t);
    const cfg = SETS[name];
    let best = null, dist = 99;
    for (const k in set) { const d = Math.abs(k - midi); if (d < dist) { dist = d; best = k; } }
    const src = c.createBufferSource();
    src.buffer = set[best];
    src.playbackRate.value = Math.pow(2, (midi - best) / 12);
    if (cfg.loop) { src.loop = true; src.loopStart = cfg.loop[0]; src.loopEnd = cfg.loop[1]; }
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(cfg.gain * velocity, t + cfg.attack);
    src.connect(g).connect(master);
    src.start(t);
    if (!cfg.loop) src.stop(t + src.buffer.duration / src.playbackRate.value + 0.05);
    let done = false;
    return {
      release(at, rel = cfg.release) {
        if (done) return; done = true;
        const now = at ?? c.currentTime;
        if (g.gain.cancelAndHoldAtTime) g.gain.cancelAndHoldAtTime(now);
        else { g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(g.gain.value, now); }
        g.gain.setTargetAtTime(0, now, rel / 4);
        try { src.stop(now + rel * 2 + 0.05); } catch (_) {}
      },
    };
  }

  /* Âm tổng hợp – chỉ dùng trong lúc mẫu âm đang tải */
  function synth(name, midi, velocity, t) {
    const c = context();
    const f = 440 * Math.pow(2, (midi - 69) / 12);
    const g = c.createGain();
    const o = c.createOscillator();
    o.type = name === "organ" ? "sine" : name === "guitar" ? "sawtooth" : "triangle";
    o.frequency.value = f;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = name === "guitar" ? 2200 : 5000;
    o.connect(lp).connect(g).connect(master);
    const peak = 0.12 * velocity;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.01);
    if (name !== "organ" && name !== "strings") g.gain.exponentialRampToValueAtTime(0.001, t + (name === "guitar" ? 1.2 : 2));
    o.start(t);
    o.stop(t + 4);
    return {
      release(at) {
        const now = at ?? c.currentTime;
        g.gain.cancelScheduledValues(now);
        g.gain.setValueAtTime(Math.max(g.gain.value, 0.0001), now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
        try { o.stop(now + 0.25); } catch (_) {}
      },
    };
  }

  /* Trống tổng hợp cho phần nhịp điệu của Organ */
  function noise() {
    if (noiseBuf) return noiseBuf;
    const c = context();
    noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return noiseBuf;
  }
  function env(t, peak, decay) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(peak, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + decay);
    g.connect(drumBus);
    return g;
  }
  function tone(t, type, f1, f2, peak, decay) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f1, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + decay * 0.6);
    o.connect(env(t, peak, decay));
    o.start(t); o.stop(t + decay + 0.05);
  }
  function noiseHit(t, type, freq, peak, decay, q = 1) {
    const s = ctx.createBufferSource();
    s.buffer = noise();
    const f = ctx.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    s.connect(f).connect(env(t, peak, decay));
    s.start(t); s.stop(t + decay + 0.05);
  }
  const drums = {
    kick: (t, v) => tone(t, "sine", 150, 42, 1.0 * v, 0.35),
    snare: (t, v) => { noiseHit(t, "bandpass", 1900, 0.7 * v, 0.18, 0.7); tone(t, "triangle", 200, 150, 0.35 * v, 0.1); },
    hat: (t, v) => noiseHit(t, "highpass", 7500, 0.28 * v, 0.05),
    shaker: (t, v) => noiseHit(t, "highpass", 5500, 0.16 * v, 0.07),
    rim: (t, v) => { tone(t, "triangle", 1750, 0, 0.35 * v, 0.035); noiseHit(t, "bandpass", 3000, 0.25 * v, 0.03, 2); },
    tom: (t, v) => tone(t, "sine", 210, 150, 0.6 * v, 0.28),
    conga: (t, v) => tone(t, "sine", 330, 260, 0.45 * v, 0.18),
    bell: (t, v) => { tone(t, "square", 587, 0, 0.09 * v, 0.22); tone(t, "square", 845, 0, 0.09 * v, 0.22); },
  };

  return {
    context, unlock, load, ready, play, drums,
    get analyser() { return analyser; },
    onReady(fn) { if (ctx) fn(); else listeners.push(fn); },
  };
})();

/* =========================================================
   THỬ CHƠI ĐÀN – Piano · Organ · Guitar
   ========================================================= */
const Studio = (function () {
  const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const SOLFA = { C: "Đô", D: "Rê", E: "Mi", F: "Fa", G: "Son", A: "La", B: "Si" };
  const KEYMAP = {
    z: 60, s: 61, x: 62, d: 63, c: 64, v: 65, g: 66, b: 67, h: 68, n: 69, j: 70, m: 71,
    q: 72, "2": 73, w: 74, "3": 75, e: 76, r: 77, "5": 78, t: 79, "6": 80, y: 81, "7": 82, u: 83,
  };
  const KEY_BY_MIDI = Object.fromEntries(Object.entries(KEYMAP).map(([k, m]) => [m, k]));
  const nameOf = (m) => NOTE_NAMES[m % 12] + (Math.floor(m / 12) - 1);
  const isBlack = (m) => [1, 3, 6, 8, 10].includes(m % 12);

  const noteNameEl = $("#noteName");
  const noteHintEl = $("#noteHint");
  const demoBtn = $("#demoBtn");
  const demoLabel = $("#demoLabel");
  let instrument = "piano";
  let organVoice = "organ";

  function show(name, hint) { noteNameEl.textContent = name; noteHintEl.textContent = hint; }
  function showNote(midi) {
    const n = nameOf(midi);
    show(n, `Nốt ${SOLFA[n[0]]}${n.includes("#") ? " thăng" : ""}`);
  }
  const voiceName = () => (instrument === "piano" ? "piano" : organVoice);

  function ensureLoaded(name) {
    if (Sound.ready(name)) return;
    show("…", "Đang tải âm thanh…");
    Sound.load(name).then(
      () => { if (noteHintEl.textContent === "Đang tải âm thanh…") show("♪", "Sẵn sàng – mời bạn chơi!"); },
      () => show("♪", "Không tải được âm thanh mẫu – dùng âm tổng hợp")
    );
  }

  /* ---------------- Bàn phím (dùng cho Piano & Organ) ---------------- */
  function createKeyboard(root) {
    const active = new Map();   // midi -> voice
    const sustained = new Set();
    let layout = "";
    let keysEl;

    function build() {
      const small = window.innerWidth < 600;
      const l = small ? "s" : "l";
      if (l === layout) return;
      layout = l;
      const start = small ? 67 : 60;           // mobile: G4–A5, desktop: C4–B5
      const whiteCount = small ? 9 : 14;
      root.innerHTML = '<div class="keys"></div>';
      keysEl = root.firstChild;
      const whites = [];
      for (let m = start; whites.length < whiteCount; m++) if (!isBlack(m)) whites.push(m);
      const ww = 100 / whiteCount;
      whites.forEach((midi) => {
        const k = document.createElement("div");
        k.className = "key key--white";
        k.dataset.midi = midi;
        k.innerHTML = `<span class="key__solfa">${SOLFA[nameOf(midi)[0]]}</span>` +
          (KEY_BY_MIDI[midi] ? `<span class="key__label">${KEY_BY_MIDI[midi]}</span>` : "");
        keysEl.appendChild(k);
      });
      whites.forEach((midi, i) => {
        if (!isBlack(midi + 1) || i === whites.length - 1) return;
        const k = document.createElement("div");
        k.className = "key key--black";
        k.dataset.midi = midi + 1;
        k.style.left = `${(i + 1 - 0.3) * ww}%`;
        k.style.width = `${0.6 * ww}%`;
        if (KEY_BY_MIDI[midi + 1]) k.innerHTML = `<span class="key__label">${KEY_BY_MIDI[midi + 1]}</span>`;
        keysEl.appendChild(k);
      });
    }

    function keyEl(midi) { return keysEl && keysEl.querySelector(`[data-midi="${midi}"]`); }
    function burst(el) {
      const span = document.createElement("span");
      span.className = "key-burst";
      span.textContent = ["♪", "♫", "♬"][(Math.random() * 3) | 0];
      span.style.left = el.offsetLeft + el.offsetWidth / 2 - 8 + "px";
      span.style.setProperty("--dx", (Math.random() - 0.5) * 60 + "px");
      span.style.setProperty("--r", (Math.random() - 0.5) * 60 + "deg");
      keysEl.appendChild(span);
      setTimeout(() => span.remove(), 1100);
    }
    function down(midi, { fx = true, velocity = 1 } = {}) {
      Sound.unlock();
      if (active.has(midi)) active.get(midi).release();
      sustained.delete(midi);
      active.set(midi, Sound.play(voiceName(), midi, { velocity }));
      const el = keyEl(midi);
      if (el) { el.classList.add("is-down"); if (fx && !reduceMotion) burst(el); }
      showNote(midi);
    }
    function up(midi) {
      const el = keyEl(midi);
      if (el) el.classList.remove("is-down");
      if (!active.has(midi)) return;
      if (instrument === "piano" && Pedal.on) { sustained.add(midi); return; }
      active.get(midi).release();
      active.delete(midi);
    }
    function releaseSustained() {
      sustained.forEach((m) => { if (active.has(m)) { active.get(m).release(); active.delete(m); } });
      sustained.clear();
    }
    function allOff() {
      active.forEach((v) => v.release());
      active.clear(); sustained.clear();
      $$(".is-down", root).forEach((k) => k.classList.remove("is-down"));
    }

    // Chuột / cảm ứng (hỗ trợ vuốt qua các phím)
    const pointers = new Map();
    root.addEventListener("pointerdown", (e) => {
      const key = e.target.closest(".key");
      if (!key) return;
      e.preventDefault();
      root.setPointerCapture?.(e.pointerId);
      const midi = +key.dataset.midi;
      pointers.set(e.pointerId, midi);
      down(midi);
    });
    root.addEventListener("pointermove", (e) => {
      if (!pointers.has(e.pointerId)) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const key = el && el.closest(".key");
      const prev = pointers.get(e.pointerId);
      if (key && root.contains(key) && +key.dataset.midi !== prev) {
        up(prev);
        pointers.set(e.pointerId, +key.dataset.midi);
        down(+key.dataset.midi);
      }
    });
    const end = (e) => { if (pointers.has(e.pointerId)) { up(pointers.get(e.pointerId)); pointers.delete(e.pointerId); } };
    root.addEventListener("pointerup", end);
    root.addEventListener("pointercancel", end);

    build();
    window.addEventListener("resize", build);
    return { down, up, allOff, releaseSustained };
  }

  const pianoKb = createKeyboard($('[data-keyboard="piano"]'));
  const organKb = createKeyboard($('[data-keyboard="organ"]'));
  const currentKb = () => (instrument === "organ" ? organKb : pianoKb);

  /* ---------------- Pedal ngân (Piano) ---------------- */
  const Pedal = {
    on: false,
    btn: $("#pedalBtn"),
    set(v) {
      this.on = v;
      this.btn.setAttribute("aria-pressed", v);
      if (!v) pianoKb.releaseSustained();
    },
  };
  Pedal.btn.addEventListener("click", () => Pedal.set(!Pedal.on));

  /* ---------------- Organ: tiếng (voice) + nhịp điệu ---------------- */
  const organEl = $(".organ");
  const lcdVoice = $("#lcdVoice"), lcdStyle = $("#lcdStyle"), lcdTempo = $("#lcdTempo");
  const beatsEls = $$("#lcdBeats i");
  const VOICE_LABEL = { organ: "ORGAN", epiano: "E.PIANO", strings: "STRINGS", piano: "GRAND PIANO" };
  $$("[data-voice]").forEach((b) => b.addEventListener("click", () => {
    $$("[data-voice]").forEach((x) => x.classList.toggle("is-active", x === b));
    organKb.allOff();
    organVoice = b.dataset.voice;
    lcdVoice.textContent = VOICE_LABEL[organVoice];
    ensureLoaded(organVoice);
  }));

  const STYLES = {
    bolero: { label: "BOLERO", tempo: 84, p: { kick: [0, 8], tom: [6, 7, 14], rim: [4, 12], shaker: [0, 2, 4, 6, 8, 10, 12, 14] } },
    pop:    { label: "POP 8BEAT", tempo: 100, p: { kick: [0, 7, 8], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] } },
    chacha: { label: "CHA CHA", tempo: 120, p: { kick: [0, 8], bell: [0, 4, 8, 12], conga: [6, 10], rim: [12, 14], hat: [2, 6, 10, 14] } },
  };
  const Rhythm = {
    style: "bolero", tempo: 84, playing: false, step: 0, next: 0, timer: null,
    setStyle(s) {
      this.style = s; this.tempo = STYLES[s].tempo;
      lcdStyle.textContent = STYLES[s].label; lcdTempo.textContent = this.tempo;
      $$("[data-style]").forEach((x) => x.classList.toggle("is-active", x.dataset.style === s));
    },
    start() {
      const c = Sound.unlock();
      this.playing = true; this.step = 0; this.next = c.currentTime + 0.06;
      $("#rhythmBtn").classList.add("is-on"); $("#rhythmBtn").textContent = "■ Stop";
      this.timer = setInterval(() => this.tick(), 25);
      this.tick();
    },
    stop() {
      this.playing = false; clearInterval(this.timer);
      $("#rhythmBtn").classList.remove("is-on"); $("#rhythmBtn").textContent = "▶ Start";
      beatsEls.forEach((b) => b.classList.remove("is-on"));
    },
    tick() {
      const c = Sound.context();
      const pattern = STYLES[this.style].p;
      while (this.next < c.currentTime + 0.12) {
        const t = this.next, st = this.step;
        for (const inst in pattern) {
          if (pattern[inst].includes(st)) Sound.drums[inst](t, st % 4 === 0 ? 1 : 0.7);
        }
        if (st % 4 === 0) {
          const beat = st / 4;
          setTimeout(() => {
            if (!this.playing) return;
            beatsEls.forEach((b, i) => b.classList.toggle("is-on", i === beat));
            organEl.classList.add("is-beat");
            setTimeout(() => organEl.classList.remove("is-beat"), 90);
          }, Math.max(0, (t - c.currentTime) * 1000));
        }
        this.next += 60 / this.tempo / 4;
        this.step = (st + 1) % 16;
      }
    },
  };
  $$("[data-style]").forEach((b) => b.addEventListener("click", () => Rhythm.setStyle(b.dataset.style)));
  $("#rhythmBtn").addEventListener("click", () => (Rhythm.playing ? Rhythm.stop() : Rhythm.start()));
  $$("[data-tempo]").forEach((b) => b.addEventListener("click", () => {
    Rhythm.tempo = Math.min(180, Math.max(50, Rhythm.tempo + +b.dataset.tempo));
    lcdTempo.textContent = Rhythm.tempo;
  }));

  /* ---------------- Guitar ---------------- */
  const OPEN = [40, 45, 50, 55, 59, 64];                 // E A D G B E (dây 6 → dây 1)
  const THICK = [3.6, 3.1, 2.6, 2, 1.5, 1.15];
  const CHORDS = [
    { name: "C",  vi: "Đô trưởng",  frets: [-1, 3, 2, 0, 1, 0] },
    { name: "G",  vi: "Son trưởng", frets: [3, 2, 0, 0, 0, 3] },
    { name: "Am", vi: "La thứ",     frets: [-1, 0, 2, 2, 1, 0] },
    { name: "Em", vi: "Mi thứ",     frets: [0, 2, 2, 0, 0, 0] },
    { name: "F",  vi: "Fa trưởng",  frets: [1, 3, 3, 2, 1, 1] },
    { name: "Dm", vi: "Rê thứ",     frets: [-1, -1, 0, 2, 3, 1] },
    { name: "D",  vi: "Rê trưởng",  frets: [-1, -1, 0, 2, 3, 2] },
    { name: "E",  vi: "Mi trưởng",  frets: [0, 2, 2, 1, 0, 0] },
  ];
  const neck = $("#guitarNeck");
  const body = $("#guitarBody");
  const bodyStrings = $("#bodyStrings");
  const chordsEl = $("#chords");
  const stringVoices = new Array(6).fill(null);
  let fretCount = 12;
  let chord = null;
  const yPct = (i) => 10 + i * 16;
  const xPct = (n) => ((1 - Math.pow(2, -n / 12)) / (1 - Math.pow(2, -(fretCount + 0.6) / 12))) * 100;
  const fretCenter = (n) => (n === 0 ? 0 : (xPct(n - 1) + xPct(n)) / 2);

  chordsEl.innerHTML = CHORDS.map((c, i) =>
    `<button class="chord" data-chord="${i}" title="${c.vi}">${c.name}<small>${i + 1}</small></button>`).join("");

  function buildNeck() {
    fretCount = window.innerWidth < 600 ? 7 : 12;
    let html = '<div class="gnut"></div>';
    for (let n = 1; n <= fretCount; n++) html += `<div class="gfret" style="left:${xPct(n)}%"></div>`;
    [3, 5, 7, 9, 12].filter((n) => n <= fretCount).forEach((n) => {
      const x = fretCenter(n);
      html += n === 12
        ? `<div class="ginlay" style="left:${x}%;top:34%"></div><div class="ginlay" style="left:${x}%;top:66%"></div>`
        : `<div class="ginlay" style="left:${x}%;top:50%"></div>`;
      html += `<span class="gnum" style="left:${x}%">${n}</span>`;
    });
    OPEN.forEach((_, i) => {
      html += `<div class="gstring${i < 4 ? " is-wound" : ""}" data-s="${i}" style="top:${yPct(i)}%;height:${THICK[i]}px;margin-top:-${THICK[i] / 2}px"></div>`;
    });
    html += '<div class="gdots"></div>';
    neck.innerHTML = html;
    placeBodyStrings();
    renderChordDots();
  }
  function placeBodyStrings() {
    const nr = neck.getBoundingClientRect(), br = body.getBoundingClientRect();
    const inner = nr.height - 6;
    bodyStrings.innerHTML = OPEN.map((_, i) => {
      const top = nr.top - br.top + 3 + (yPct(i) / 100) * inner;
      return `<div class="bstring${i < 4 ? " is-wound" : ""}" data-s="${i}" style="top:${top}px;height:${THICK[i]}px;margin-top:-${THICK[i] / 2}px"></div>`;
    }).join("");
  }
  function renderChordDots() {
    const dots = $(".gdots", neck);
    if (!dots) return;
    if (!chord) { dots.innerHTML = ""; return; }
    dots.innerHTML = chord.frets.map((f, i) => {
      if (f < 0) return `<span class="gmute" style="top:${yPct(i)}%">×</span>`;
      if (f === 0) return "";
      return `<span class="gdot" style="left:${fretCenter(f)}%;top:${yPct(i)}%">${f}</span>`;
    }).join("");
  }
  function ring(i) {
    $$(`[data-s="${i}"]`).forEach((s) => {
      s.classList.remove("is-ringing"); void s.offsetWidth; s.classList.add("is-ringing");
      clearTimeout(s._t); s._t = setTimeout(() => s.classList.remove("is-ringing"), 1200);
    });
  }
  function pluck(i, fret, { velocity = 0.9, delay = 0 } = {}) {
    const c = Sound.unlock();
    const when = c.currentTime + delay;
    if (stringVoices[i]) stringVoices[i].release(when, 0.06);
    stringVoices[i] = Sound.play("guitar", OPEN[i] + fret, { velocity, when });
    if (delay) setTimeout(() => ring(i), delay * 1000); else ring(i);
  }
  function strum(dir = "down", velocity = 0.9) {
    const frets = chord ? chord.frets : [0, 0, 0, 0, 0, 0];
    const order = dir === "down" ? [0, 1, 2, 3, 4, 5] : [5, 4, 3, 2];
    let k = 0;
    order.forEach((i) => {
      if (frets[i] < 0) return;
      pluck(i, frets[i], { velocity: velocity * (dir === "down" ? 1 : 0.7), delay: k++ * (dir === "down" ? 0.016 : 0.012) });
    });
  }
  function selectChord(idx, { play = true } = {}) {
    chord = CHORDS[idx];
    $$(".chord", chordsEl).forEach((b) => b.classList.toggle("is-active", +b.dataset.chord === idx));
    renderChordDots();
    show(chord.name, `Hợp âm ${chord.name} – ${chord.vi}`);
    if (play) {
      strum("down");
      const b = $(`[data-chord="${idx}"]`, chordsEl);
      b.classList.add("is-hit"); setTimeout(() => b.classList.remove("is-hit"), 120);
    }
  }
  chordsEl.addEventListener("click", (e) => {
    const b = e.target.closest(".chord");
    if (b) selectChord(+b.dataset.chord);
  });

  // Chạm vào cần đàn: gảy nốt tại phím đó
  function neckHit(e) {
    const r = neck.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    const s = Math.max(0, Math.min(5, Math.round((y - 10) / 16)));
    let f = 1;
    while (f < fretCount && x > xPct(f)) f++;
    return { s, f };
  }
  let neckPointer = null, lastNeck = "";
  function playNeck(e) {
    const { s, f } = neckHit(e);
    const id = s + ":" + f;
    if (id === lastNeck) return;
    lastNeck = id;
    pluck(s, f);
    showNote(OPEN[s] + f);
    const dot = document.createElement("span");
    dot.className = "gdot gdot--tap";
    dot.style.left = fretCenter(f) + "%";
    dot.style.top = yPct(s) + "%";
    dot.textContent = f;
    neck.appendChild(dot);
    setTimeout(() => dot.remove(), 1000);
  }
  neck.addEventListener("pointerdown", (e) => {
    e.preventDefault(); neckPointer = e.pointerId; lastNeck = "";
    neck.setPointerCapture?.(e.pointerId);
    playNeck(e);
  });
  neck.addEventListener("pointermove", (e) => { if (e.pointerId === neckPointer) playNeck(e); });
  ["pointerup", "pointercancel"].forEach((ev) => neck.addEventListener(ev, () => (neckPointer = null)));

  // Kéo qua thùng đàn: quạt từng dây theo hợp âm đang chọn
  let bodyPointer = null, lastY = 0;
  const stringYs = () => $$(".bstring", bodyStrings).map((s) => s.getBoundingClientRect().top + s.offsetHeight / 2);
  function bodyPluck(i) {
    const f = chord ? chord.frets[i] : 0;
    if (f >= 0) pluck(i, f, { velocity: 0.85 });
  }
  body.addEventListener("pointerdown", (e) => {
    e.preventDefault(); bodyPointer = e.pointerId; lastY = e.clientY;
    body.setPointerCapture?.(e.pointerId);
    const ys = stringYs();
    let nearest = 0;
    ys.forEach((y, i) => { if (Math.abs(y - e.clientY) < Math.abs(ys[nearest] - e.clientY)) nearest = i; });
    if (Math.abs(ys[nearest] - e.clientY) < 14) bodyPluck(nearest);
    if (chord) show(chord.name, `Hợp âm ${chord.name} – ${chord.vi}`);
  });
  body.addEventListener("pointermove", (e) => {
    if (e.pointerId !== bodyPointer) return;
    const y = e.clientY, lo = Math.min(lastY, y), hi = Math.max(lastY, y);
    const ys = stringYs();
    const crossed = ys.map((sy, i) => [sy, i]).filter(([sy]) => sy > lo && sy <= hi);
    if (y < lastY) crossed.reverse();
    crossed.forEach(([, i]) => bodyPluck(i));
    lastY = y;
  });
  ["pointerup", "pointercancel"].forEach((ev) => body.addEventListener(ev, () => (bodyPointer = null)));

  /* ---------------- Chuyển nhạc cụ ---------------- */
  const DEMO_LABEL = {
    piano: "Nghe “Kìa con bướm vàng”",
    organ: "Nghe Organ có nhịp điệu",
    guitar: "Nghe quạt chả C – G – Am – F",
  };
  function setInstrument(name) {
    if (name === instrument) return;
    stopDemo();
    pianoKb.allOff(); organKb.allOff();
    if (Rhythm.playing) Rhythm.stop();
    instrument = name;
    $$(".instrument-tab").forEach((t) => {
      const on = t.dataset.instrument === name;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on);
    });
    $$(".inst").forEach((p) => p.classList.toggle("is-active", p.dataset.panel === name));
    demoLabel.textContent = DEMO_LABEL[name];
    show("♪", name === "guitar" ? "Chọn một hợp âm để quạt đàn" : "Chạm một phím để bắt đầu");
    if (name === "guitar") { requestAnimationFrame(buildNeck); ensureLoaded("guitar"); }
    else ensureLoaded(voiceName());
  }
  $$(".instrument-tab").forEach((t) => t.addEventListener("click", () => { Sound.unlock(); setInstrument(t.dataset.instrument); }));

  /* ---------------- Bàn phím máy tính ---------------- */
  const tryVisible = () => { const r = $("#try").getBoundingClientRect(); return r.bottom > 80 && r.top < innerHeight - 80; };
  const pressed = new Set();
  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest && e.target.closest("input, textarea, select")) return;
    if (!tryVisible() || $(".modal:not([hidden]), .lightbox:not([hidden])")) return;
    const key = e.key.toLowerCase();
    if (instrument === "piano" && e.key === " ") { e.preventDefault(); if (!e.repeat) Pedal.set(true); return; }
    if (e.repeat) return;
    if (instrument === "guitar") {
      const idx = +key - 1;
      if (idx >= 0 && idx < CHORDS.length) selectChord(idx);
      return;
    }
    const midi = KEYMAP[key];
    if (midi === undefined) return;
    pressed.add(midi);
    currentKb().down(midi);
  });
  window.addEventListener("keyup", (e) => {
    if (instrument === "piano" && e.key === " " && Pedal.on) { e.preventDefault(); Pedal.set(false); return; }
    const midi = KEYMAP[e.key.toLowerCase()];
    if (midi !== undefined && pressed.has(midi)) { pressed.delete(midi); currentKb().up(midi); }
  });

  /* ---------------- Bài mẫu ---------------- */
  // “Kìa con bướm vàng” (dân ca) – [midi, số phách]
  const MELODY = [
    [72, 1], [74, 1], [76, 1], [72, 1], [72, 1], [74, 1], [76, 1], [72, 1],
    [76, 1], [77, 1], [79, 2], [76, 1], [77, 1], [79, 2],
    [79, .5], [81, .5], [79, .5], [77, .5], [76, 1], [72, 1],
    [79, .5], [81, .5], [79, .5], [77, .5], [76, 1], [72, 1],
    [72, 1], [67, 1], [72, 2], [72, 1], [67, 1], [72, 2],
  ];
  let timers = [], demoOn = false;
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  function stopDemo() {
    timers.forEach(clearTimeout); timers = [];
    if (demoOn && instrument === "organ" && Rhythm.playing) Rhythm.stop();
    demoOn = false;
    pianoKb.allOff(); organKb.allOff();
    demoLabel.textContent = DEMO_LABEL[instrument];
  }
  function playMelody(kb, beatMs) {
    let t = 0;
    MELODY.forEach(([m, len]) => {
      later(() => kb.down(m, { fx: false, velocity: 0.9 }), t);
      later(() => kb.up(m), t + len * beatMs * 0.92);
      t += len * beatMs;
    });
    return t;
  }
  function playGuitarDemo() {
    const prog = [0, 1, 2, 4, 0];           // C – G – Am – F – C
    const eighth = 60000 / 92 / 2;
    const pattern = [[0, "down"], [2, "down"], [3, "up"], [5, "up"], [6, "down"], [7, "up"]];
    let t = 0;
    prog.forEach((ci, bar) => {
      later(() => selectChord(ci, { play: false }), t);
      if (bar === prog.length - 1) { later(() => strum("down", 1), t); t += eighth * 8; return; }
      pattern.forEach(([pos, dir]) => later(() => strum(dir, pos === 0 ? 1 : 0.85), t + pos * eighth));
      t += eighth * 8;
    });
    return t;
  }
  demoBtn.addEventListener("click", () => {
    if (demoOn) return stopDemo();
    Sound.unlock();
    demoOn = true;
    demoLabel.textContent = "Dừng lại";
    let total;
    if (instrument === "piano") total = playMelody(pianoKb, 430);
    else if (instrument === "organ") {
      Rhythm.setStyle("pop");
      if (Rhythm.playing) Rhythm.stop();
      Rhythm.start();
      total = playMelody(organKb, 60000 / Rhythm.tempo);
    } else total = playGuitarDemo();
    later(stopDemo, total + 300);
  });

  /* ---------------- Visualizer ---------------- */
  (function viz() {
    const canvas = $("#vizCanvas");
    const c = canvas.getContext("2d");
    function size() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function idle() {
      size();
      const w = canvas.clientWidth, h = canvas.clientHeight;
      c.fillStyle = "rgba(125,211,252,.25)";
      for (let i = 0; i < 64; i++) c.fillRect(i * (w / 64) + 2, h - 6, w / 64 - 4, 2);
    }
    idle();
    Sound.onReady(() => {
      const analyser = Sound.analyser;
      const data = new Uint8Array(analyser.frequencyBinCount);
      size();
      window.addEventListener("resize", size);
      (function frame() {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        c.clearRect(0, 0, w, h);
        analyser.getByteFrequencyData(data);
        const bars = 64, bw = w / bars;
        const grad = c.createLinearGradient(0, h, 0, 0);
        grad.addColorStop(0, "#2b55d6"); grad.addColorStop(0.6, "#7dd3fc"); grad.addColorStop(1, "#ffc93c");
        c.fillStyle = grad;
        for (let i = 0; i < bars; i++) {
          const bh = Math.max(2, (data[Math.floor(i * 1.6)] / 255) * (h - 10));
          c.fillRect(i * bw + 2, h - bh - 4, bw - 4, bh);
        }
        requestAnimationFrame(frame);
      })();
    });
  })();

  // Chạm vào khu vực đàn: đảm bảo âm thanh của nhạc cụ hiện tại đã được tải
  $("#studio").addEventListener("pointerdown", () => {
    Sound.unlock();
    ensureLoaded(instrument === "guitar" ? "guitar" : voiceName());
  }, true);

  // Tải trước âm thanh piano khi người dùng cuộn gần tới phần thử đàn
  new IntersectionObserver(([e], obs) => {
    if (e.isIntersecting) { Sound.load("piano").catch(() => {}); obs.disconnect(); }
  }, { rootMargin: "600px" }).observe($("#try"));

  window.addEventListener("resize", () => { if (instrument === "guitar") buildNeck(); });
  buildNeck();
})();

/* =========================================================
   LỊCH HỌC – thời khóa biểu tương tác
   ========================================================= */
const Schedule = (function () {
  const DAY_NAME = Object.fromEntries(CONFIG.schedule.map((d) => [d.day, d.label]));
  const tt = $("#timetable");
  const pickedEl = $("#ttPicked");
  let filter = "all";                // "all" | "Piano" | "Guitar"
  const picks = [null, null];        // [{day, hour}, …]
  let onChange = () => {};

  const pad = (n) => String(n).padStart(2, "0");
  const range = (h) => `${h}h – ${h + 1}h`;
  const allowed = (d, course) => !course || course === "all" || d.courses.includes(course);
  const filterCourse = () => (filter === "all" ? null : filter);
  const findDay = (day) => CONFIG.schedule.find((d) => d.day === day);
  const label = (p) => `${DAY_NAME[p.day]}, ${range(p.hour)}`;

  function render() {
    const today = new Date().getDay();
    tt.innerHTML = CONFIG.schedule.map((d) => {
      const ok = allowed(d, filterCourse());
      const morning = d.times.filter((h) => h < 12), later = d.times.filter((h) => h >= 12);
      const chip = (h) => {
        const pi = picks.findIndex((p) => p && p.day === d.day && p.hour === h);
        return `<button type="button" class="tt-chip${d.courses === KEYS_ONLY ? " tt-chip--key" : ""}${pi >= 0 ? " is-picked" : ""}"
          data-day="${d.day}" data-hour="${h}" ${pi >= 0 ? `data-pick="${pi + 1}"` : ""} ${ok ? "" : "disabled"}
          aria-label="${d.label} ${range(h)}">${range(h)}</button>`;
      };
      const groups = morning.length && later.length
        ? `<span class="tt-sep">Sáng</span>${morning.map(chip).join("")}<span class="tt-break"></span><span class="tt-sep">Chiều – tối</span>${later.map(chip).join("")}`
        : d.times.map(chip).join("");
      const sub = d.courses === KEYS_ONLY ? "Piano / Organ" : "Guitar · Piano · Organ";
      return `<div class="tt-row${d.day === today ? " is-today" : ""}${ok ? "" : " is-dim"}">
        <div class="tt-day"><b>${d.label}</b><small>${sub}</small>
          <span>${d.isNew ? '<span class="tt-badge tt-badge--new">Mới · Đợt 3</span>' : ""}${d.day === today ? '<span class="tt-badge tt-badge--today">Hôm nay</span>' : ""}</span>
        </div>
        <div class="tt-slots">${groups}</div>
      </div>`;
    }).join("");
    const chosen = picks.filter(Boolean);
    pickedEl.innerHTML = chosen.length
      ? `Đã chọn: ${chosen.map(label).join(" · ")}${chosen.length === 2 ? ' → <a href="#register">Đăng ký</a>' : " (chọn thêm 1 buổi)"}`
      : "Chưa chọn buổi nào";
    updateLive();
  }

  function pick(day, hour) {
    const exist = picks.findIndex((p) => p && p.day === day && p.hour === hour);
    if (exist >= 0) { picks[exist] = null; }
    else {
      const sameDay = picks.findIndex((p) => p && p.day === day);
      if (sameDay >= 0) { picks[sameDay] = { day, hour }; toast("Mỗi ngày chọn 1 buổi – đã đổi sang " + range(hour)); }
      else {
        const empty = picks.findIndex((p) => !p);
        if (empty >= 0) picks[empty] = { day, hour };
        else { picks[1] = { day, hour }; toast("Đã thay Buổi 2 bằng " + DAY_NAME[day] + ", " + range(hour)); }
      }
    }
    render(); onChange();
  }
  tt.addEventListener("click", (e) => {
    const c = e.target.closest(".tt-chip");
    if (c && !c.disabled) pick(+c.dataset.day, +c.dataset.hour);
  });

  function setFilter(f, { silent = false } = {}) {
    filter = f;
    $$(".tt-filter__btn").forEach((b) => {
      const on = b.dataset.filter === f;
      b.classList.toggle("is-active", on); b.setAttribute("aria-selected", on);
    });
    // bỏ các buổi không phù hợp môn
    let removed = 0;
    picks.forEach((p, i) => { if (p && !allowed(findDay(p.day), filterCourse())) { picks[i] = null; removed++; } });
    if (removed && !silent) toast("Lớp Thứ 7 – CN chỉ dành cho Piano / Organ – đã bỏ buổi không phù hợp");
    render(); onChange();
  }
  $$(".tt-filter__btn").forEach((b) => b.addEventListener("click", () => setFilter(b.dataset.filter)));

  /* --- Trạng thái theo giờ thật --- */
  const liveEl = $("#liveStatus"), liveText = $("#liveText"), cd = $("#countdown");
  function nextSession(now) {
    for (let add = 0; add < 8; add++) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + add);
      const d = findDay(date.getDay());
      if (!d || !allowed(d, filterCourse())) continue;
      for (const h of d.times) {
        const start = new Date(date); start.setHours(h, 0, 0, 0);
        const end = new Date(date); end.setHours(h + 1, 0, 0, 0);
        if (now < end) return { day: d.day, hour: h, start, end, live: now >= start };
      }
    }
    return null;
  }
  function fmt(ms) {
    const s = Math.floor(ms / 1000);
    const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
    return (d ? `${d} ngày ` : "") + `${pad(h)}:${pad(m)}:${pad(s % 60)}`;
  }
  function updateLive() {
    const now = new Date();
    const n = nextSession(now);
    $$(".tt-chip.is-live, .tt-chip.is-next", tt).forEach((c) => c.classList.remove("is-live", "is-next"));
    if (!n) return;
    const chip = $(`.tt-chip[data-day="${n.day}"][data-hour="${n.hour}"]`, tt);
    const sameDay = n.start.toDateString() === now.toDateString();
    const dayLabel = sameDay ? "Hôm nay" : `${DAY_NAME[n.day]} ${pad(n.start.getDate())}/${pad(n.start.getMonth() + 1)}`;
    if (n.live) {
      liveEl.classList.add("is-live"); chip && chip.classList.add("is-live");
      liveText.textContent = `Đang có lớp: ${range(n.hour)} · còn`;
      cd.textContent = fmt(n.end - now);
    } else {
      liveEl.classList.remove("is-live"); chip && chip.classList.add("is-next");
      liveText.textContent = `Buổi học tiếp theo: ${dayLabel}, ${range(n.hour)} · còn`;
      cd.textContent = fmt(n.start - now);
    }
  }
  setInterval(updateLive, 1000);
  render();

  return {
    picks, label, findDay, allowed, range,
    get filter() { return filter; },
    setFilter, render,
    set(i, p) { picks[i] = p; render(); },
    onChange(fn) { onChange = fn; },
  };
})();

/* =========================================================
   FORM ĐĂNG KÝ
   ========================================================= */
const form = $("#registerForm");
const sessionsBox = $("#sessions");
const adviseBox = $("#fAdvise");
const selDay = [form.elements.day1, form.elements.day2];
const selTime = [form.elements.time1, form.elements.time2];
const courseOf = () => (form.querySelector('input[name="course"]:checked') || {}).value || null;

function setError(name, msg) {
  const p = $(`[data-error="${name}"]`, form);
  if (p) p.textContent = msg;
  if (name === "course") $(".pick", form).classList.add("has-error");
  else if (name === "sessions") sessionsBox.classList.add("has-error");
  else form.elements[name]?.closest(".field")?.classList.add("has-error");
}
function clearError(name) {
  const p = $(`[data-error="${name}"]`, form);
  if (p) p.textContent = "";
  if (name === "course") $(".pick", form).classList.remove("has-error");
  else if (name === "sessions") sessionsBox.classList.remove("has-error");
  else form.elements[name]?.closest(".field")?.classList.remove("has-error");
}
["name", "phone", "birthYear"].forEach((n) => form.elements[n].addEventListener("input", () => clearError(n)));

/* Đồng bộ ô chọn buổi trong form <-> thời khóa biểu */
function fillSelects() {
  const course = courseOf();
  const days = CONFIG.schedule.filter((d) => Schedule.allowed(d, course));
  [0, 1].forEach((i) => {
    const p = Schedule.picks[i];
    selDay[i].innerHTML = `<option value="">Chọn ngày</option>` +
      days.map((d) => `<option value="${d.day}" ${p && p.day === d.day ? "selected" : ""}>${d.label}</option>`).join("");
    const d = p && Schedule.findDay(p.day);
    selTime[i].innerHTML = `<option value="">Chọn giờ</option>` +
      (d ? d.times.map((h) => `<option value="${h}" ${p.hour === h ? "selected" : ""}>${Schedule.range(h)}</option>`).join("") : "");
    selTime[i].disabled = !d;
  });
}
[0, 1].forEach((i) => {
  selDay[i].addEventListener("change", () => {
    const day = selDay[i].value === "" ? null : +selDay[i].value;
    if (day === null) { Schedule.set(i, null); fillSelects(); return; }
    const d = Schedule.findDay(day);
    Schedule.set(i, { day, hour: d.times[0] });
    fillSelects(); clearError("sessions");
  });
  selTime[i].addEventListener("change", () => {
    const p = Schedule.picks[i];
    if (p && selTime[i].value) Schedule.set(i, { day: p.day, hour: +selTime[i].value });
    clearError("sessions");
  });
});
Schedule.onChange(() => { fillSelects(); clearError("sessions"); });
fillSelects();

adviseBox.addEventListener("change", () => {
  sessionsBox.classList.toggle("is-disabled", adviseBox.checked);
  clearError("sessions");
});

/* Chọn môn: lọc lịch theo môn */
$$('input[name="course"]', form).forEach((r) => r.addEventListener("change", () => {
  clearError("course");
  Schedule.setFilter(r.value === "Guitar" ? "Guitar" : "Piano");
}));
$$("[data-pick-course]").forEach((btn) => btn.addEventListener("click", () => {
  const r = $(`input[name="course"][value="${btn.dataset.pickCourse}"]`);
  r.checked = true;
  r.dispatchEvent(new Event("change"));
  $("#schedule").scrollIntoView({ behavior: "smooth" });
  toast(`Đã chọn môn ${btn.dataset.pickCourse} – mời bạn chọn 2 buổi học ♪`);
}));

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  const course = courseOf();
  let ok = true;
  if (!course) { setError("course", "Vui lòng chọn môn học."); ok = false; }
  if (!data.name || data.name.trim().length < 2) { setError("name", "Vui lòng nhập họ tên học viên."); ok = false; }
  const phone = (data.phone || "").replace(/[\s.\-()]/g, "");
  if (!/^(0|\+84)\d{9,10}$/.test(phone)) { setError("phone", "Số điện thoại chưa đúng (VD: 0905 123 456)."); ok = false; }
  const year = data.birthYear ? +data.birthYear : null;
  if (year && (year < 1930 || year > new Date().getFullYear() - 3)) { setError("birthYear", "Năm sinh chưa hợp lệ."); ok = false; }
  const chosen = Schedule.picks.filter(Boolean);
  if (!adviseBox.checked) {
    if (chosen.length < 2) { setError("sessions", "Vui lòng chọn đủ 2 buổi/tuần, hoặc tick “nhờ thầy tư vấn”."); ok = false; }
    else if (chosen[0].day === chosen[1].day) { setError("sessions", "Hai buổi học nên ở hai ngày khác nhau."); ok = false; }
    else if (course && chosen.some((p) => !Schedule.allowed(Schedule.findDay(p.day), course))) {
      setError("sessions", "Lớp Thứ 7 – CN chỉ dành cho Piano / Organ."); ok = false;
    }
  }
  if (!ok) { $(".has-error", form)?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }

  const sessions = adviseBox.checked ? "Nhờ thầy tư vấn lịch" : chosen.map(Schedule.label).join(" | ");
  const entry = {
    thoiGian: new Date().toLocaleString("vi-VN"),
    monHoc: course,
    hoTen: data.name.trim(),
    soDienThoai: phone,
    namSinh: year || "",
    lichHoc: sessions,
    ghiChu: (data.note || "").trim(),
  };

  const btn = $("#submitBtn");
  btn.classList.add("is-loading");
  $("span", btn).textContent = "Đang gửi…";

  try {
    const list = JSON.parse(localStorage.getItem("ltt_registrations") || "[]");
    list.push(entry);
    localStorage.setItem("ltt_registrations", JSON.stringify(list));
  } catch (_) {}

  let sent = false;
  if (CONFIG.formEndpoint) {
    try {
      await fetch(CONFIG.formEndpoint, { method: "POST", mode: "no-cors", body: new URLSearchParams(entry) });
      sent = true;
    } catch (err) {
      console.warn("Không gửi được đăng ký:", err);
    }
  } else {
    await new Promise((r) => setTimeout(r, 500));
  }

  btn.classList.remove("is-loading");
  $("span", btn).textContent = "Gửi đăng ký";

  const summary =
    `ĐĂNG KÝ LỚP NHẠC THẦY TƯỜNG\n` +
    `• Môn học: ${entry.monHoc}\n` +
    `• Học viên: ${entry.hoTen}${entry.namSinh ? ` (sinh năm ${entry.namSinh})` : ""}\n` +
    `• SĐT: ${entry.soDienThoai}\n` +
    `• Lịch học: ${adviseBox.checked ? "Nhờ thầy tư vấn" : chosen.map(Schedule.label).join("; ")}` +
    (entry.ghiChu ? `\n• Ghi chú: ${entry.ghiChu}` : "");
  openModal(summary, sent);

  form.reset();
  Schedule.picks[0] = Schedule.picks[1] = null;
  sessionsBox.classList.remove("is-disabled");
  Schedule.setFilter("all", { silent: true });
});

/* ---------- Modal ---------- */
const modal = $("#successModal");
let lastSummary = "";
function openModal(summary, sent) {
  lastSummary = summary;
  $("#modalSummary").textContent = summary;
  if (sent) {
    $("#modalIcon").textContent = "🎉";
    $("#modalTitle").textContent = "Đăng ký thành công!";
    $("#modalText").innerHTML = 'Thầy Tường đã nhận được thông tin và sẽ liên hệ với bạn sớm nhất.<br><span class="modal__ok">✓ Đã gửi tới Thầy Tường</span>';
    $("#modalLabel").textContent = "Muốn được phản hồi nhanh hơn? Nhắn thêm cho thầy:";
  } else {
    $("#modalIcon").textContent = "📨";
    $("#modalTitle").textContent = "Còn 1 bước nữa!";
    $("#modalText").textContent = "Hãy gửi thông tin dưới đây cho Thầy Tường bằng một trong các cách sau để hoàn tất đăng ký.";
    $("#modalLabel").textContent = "Gửi cho Thầy Tường qua:";
  }
  $("#smsBtn").href = `sms:${phoneDigits}?&body=${encodeURIComponent(summary)}`;
  modal.hidden = false;
  document.body.classList.add("no-scroll");
  confetti();
}
async function copySummary() {
  try { await navigator.clipboard.writeText(lastSummary); return true; }
  catch (_) {
    const ta = document.createElement("textarea");
    ta.value = lastSummary; document.body.appendChild(ta); ta.select();
    const ok = document.execCommand("copy"); ta.remove(); return ok;
  }
}
$("#copyBtn").addEventListener("click", async () => {
  toast((await copySummary()) ? "Đã sao chép thông tin đăng ký" : "Không sao chép được, bạn hãy chụp màn hình nhé.");
});
$("#zaloBtn").addEventListener("click", async () => {
  const ok = await copySummary();
  window.open(`https://zalo.me/${CONFIG.zalo.replace(/\D/g, "")}`, "_blank", "noopener");
  toast(ok ? "Đã sao chép – hãy dán vào khung chat Zalo với thầy" : "Hãy nhắn cho thầy qua Zalo: " + CONFIG.phone);
});

/* ---------- Lightbox poster ---------- */
const lightbox = $("#lightbox");
const posters = $$("[data-poster]").sort((a, b) => a.dataset.poster - b.dataset.poster);
let lbIndex = 0;
function showPoster(i) {
  lbIndex = (i + posters.length) % posters.length;
  const img = $("img", posters[lbIndex]);
  $("#lbImg").src = img.src;
  $("#lbImg").alt = img.alt;
}
posters.forEach((p, i) => p.addEventListener("click", () => {
  showPoster(i); lightbox.hidden = false; document.body.classList.add("no-scroll");
}));
$("#lbPrev").addEventListener("click", () => showPoster(lbIndex - 1));
$("#lbNext").addEventListener("click", () => showPoster(lbIndex + 1));

function closeAll() {
  modal.hidden = true; lightbox.hidden = true;
  document.body.classList.remove("no-scroll");
}
$$("[data-close]").forEach((b) => b.addEventListener("click", closeAll));
[modal, lightbox].forEach((el) => el.addEventListener("click", (e) => { if (e.target === el) closeAll(); }));
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeAll();
  if (!lightbox.hidden && e.key === "ArrowLeft") showPoster(lbIndex - 1);
  if (!lightbox.hidden && e.key === "ArrowRight") showPoster(lbIndex + 1);
});

/* ---------- Confetti nốt nhạc ---------- */
function confetti() {
  if (reduceMotion) return;
  const glyphs = ["♪", "♫", "♬", "🎵", "🎶"];
  for (let i = 0; i < 28; i++) {
    const s = document.createElement("span");
    s.textContent = glyphs[(Math.random() * glyphs.length) | 0];
    Object.assign(s.style, {
      position: "fixed", left: 50 + (Math.random() - 0.5) * 30 + "vw", top: "55vh", zIndex: 400,
      fontSize: 16 + Math.random() * 22 + "px", color: ["#ffc93c", "#2b55d6", "#fb923c", "#16a34a"][i % 4],
      pointerEvents: "none", transition: "transform 1.6s cubic-bezier(.2,.8,.2,1), opacity 1.6s",
    });
    document.body.appendChild(s);
    requestAnimationFrame(() => {
      s.style.transform = `translate(${(Math.random() - 0.5) * 600}px, ${-200 - Math.random() * 400}px) rotate(${(Math.random() - 0.5) * 360}deg)`;
      s.style.opacity = "0";
    });
    setTimeout(() => s.remove(), 1700);
  }
}

/* ---------- Footer ---------- */
(function footer() {
  const social = $("#footerSocial");
  social.insertAdjacentHTML("beforeend", `<a href="https://zalo.me/${CONFIG.zalo.replace(/\D/g, "")}" target="_blank" rel="noopener">Zalo</a>`);
  if (CONFIG.facebook) social.insertAdjacentHTML("beforeend", `<a href="${CONFIG.facebook}" target="_blank" rel="noopener">Facebook</a>`);
  social.insertAdjacentHTML("beforeend", `<a href="tel:${phoneDigits}">📞 ${CONFIG.phone}</a>`);
  $("#year").textContent = new Date().getFullYear();
})();
