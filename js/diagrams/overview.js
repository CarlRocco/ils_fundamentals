/* Module 1 diagrams: system overview and marker beacon fly-through. */
(function () {
  const { h, s, frame, segmented, readouts, planeSide, FT_PER_NM } = ILS.util;

  /* ---------- Approach overview (plan + profile, clickable components) ---------- */
  ILS.diagrams.approachOverview = function (el) {
    const body = frame(el, 'Anatomy of an ILS approach', 'Select a component to learn what it does. Not to scale.');
    const INFO = {
      loc: ['Localizer (LOC)', 'A VHF antenna array beyond the departure (stop) end of the runway, 108.10–111.95 MHz. It radiates the lateral course: 90 Hz modulation predominates on the left of the course and 150 Hz on the right, as seen by an arriving aircraft.'],
      gs: ['Glide slope (GS)', 'A UHF antenna mast (329.15–335.00 MHz) beside the runway, typically 750–1,250 ft past the threshold and 400–600 ft from centerline. It uses ground reflection to form the vertical path, usually 3°: 90 Hz above the path, 150 Hz below.'],
      om: ['Outer marker (OM)', '75 MHz fan marker 4–7 NM from the threshold, near where the glide path crosses the intercept altitude. Continuous dashes at 400 Hz and a blue light. Many have been decommissioned and replaced by DME or RNAV fixes.'],
      mm: ['Middle marker (MM)', '75 MHz marker about 3,500 ft from the threshold, near the CAT I decision height. Alternating dots and dashes at 1,300 Hz and an amber light. Most U.S. middle markers have been decommissioned.'],
      im: ['Inner marker (IM)', '75 MHz marker between the MM and the threshold, used on some CAT II approaches near the decision height. Dots at 3,000 Hz and a white light.'],
      dme: ['DME', 'Distance measuring equipment, frequency-paired with the localizer and often co-located with the glide slope so it reads near zero at touchdown. It can replace marker beacons for fix identification.'],
      als: ['Approach lighting system (ALS)', 'Not a radio aid, but part of the ILS ground system for lower minimums. Lights such as ALSF-2 or MALSR let the pilot transition from instruments to visual references.'],
      path: ['Glide path & course', 'The localizer course and glide path together define a line in space that ends at the runway. The aircraft flies down it, keeping both needles centered, to the decision height.'],
    };
    const svg = s('svg', { viewBox: '0 0 820 430', class: 'dg-svg', role: 'group', 'aria-label': 'ILS layout in plan and profile views' });
    // Plan view
    svg.append(s('rect', { x: 0, y: 0, width: 820, height: 205, class: 's-grass' }));
    svg.append(s('text', { x: 12, y: 20, class: 's-muted' }, 'PLAN VIEW'));
    // localizer sector
    svg.append(s('path', { d: 'M742 110 L40 62 L40 110 Z', class: 's-s90' }));
    svg.append(s('path', { d: 'M742 110 L40 158 L40 110 Z', class: 's-s150' }));
    svg.append(s('text', { x: 60, y: 92, class: 's-text', style: 'fill:var(--c90)' }, '90 Hz predominates'));
    svg.append(s('text', { x: 60, y: 140, class: 's-text', style: 'fill:var(--c150)' }, '150 Hz predominates'));
    svg.append(s('text', { x: 40, y: 182, class: 's-muted' }, '← aircraft arrive from this side'));
    // runway
    svg.append(s('rect', { x: 470, y: 102, width: 230, height: 16, class: 's-runway' }), s('line', { x1: 474, y1: 110, x2: 696, y2: 110, class: 's-cl' }));
    svg.append(s('text', { x: 585, y: 136, class: 's-muted', 'text-anchor': 'middle' }, 'Runway'));
    const hot = (key, label, children) => {
      const g = s('g', { class: 's-hot', tabindex: 0, role: 'button', 'aria-label': label, 'data-key': key }, children);
      g.addEventListener('click', () => select(key));
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(key); } });
      svg.append(g);
      return g;
    };
    // ALS
    const als = [];
    for (let i = 0; i < 6; i++) als.push(s('line', { x1: 465 - i * 9, y1: 104, x2: 465 - i * 9, y2: 116, stroke: 'var(--warn)', 'stroke-width': 2 }));
    hot('als', 'Approach lighting system', [s('rect', { x: 412, y: 96, width: 58, height: 28, rx: 4, class: 's-hl' }), ...als, s('text', { x: 440, y: 92, class: 's-muted', 'text-anchor': 'middle' }, 'ALS')]);
    // Localizer
    const locBars = [];
    for (let i = 0; i < 7; i++) locBars.push(s('rect', { x: 738, y: 92 + i * 5.5, width: 8, height: 3, class: 's-ant' }));
    hot('loc', 'Localizer antenna', [s('rect', { x: 726, y: 84, width: 46, height: 52, rx: 4, class: 's-hl' }), ...locBars, s('text', { x: 750, y: 80, class: 's-text', 'text-anchor': 'middle' }, 'LOC')]);
    // Glide slope + DME
    hot('gs', 'Glide slope antenna', [s('rect', { x: 508, y: 134, width: 34, height: 34, rx: 4, class: 's-hl' }), s('circle', { cx: 525, cy: 150, r: 6, class: 's-ant' }), s('text', { x: 525, y: 182, class: 's-text', 'text-anchor': 'middle' }, 'GS')]);
    hot('dme', 'DME', [s('rect', { x: 546, y: 140, width: 36, height: 22, rx: 4, class: 's-hl' }), s('rect', { x: 556, y: 145, width: 14, height: 12, fill: 'var(--csb)' }), s('text', { x: 600, y: 156, class: 's-muted' }, 'DME')]);
    // markers (plan)
    const mk = (key, x, label, color) => hot(key, label, [
      s('rect', { x: x - 16, y: 70, width: 32, height: 80, rx: 4, class: 's-hl' }),
      s('ellipse', { cx: x, cy: 110, rx: 6, ry: 34, fill: color, opacity: 0.35, stroke: color }),
      s('text', { x, y: 64, class: 's-text', 'text-anchor': 'middle' }, label.split(' ').map((w) => w[0]).join('')),
    ]);
    mk('om', 110, 'Outer Marker', '#3b6fd8');
    mk('mm', 360, 'Middle Marker', '#d99a00');
    mk('im', 402, 'Inner Marker', '#9aa3ad');

    // Profile view
    svg.append(s('rect', { x: 0, y: 212, width: 820, height: 218, class: 's-sky' }));
    svg.append(s('text', { x: 12, y: 232, class: 's-muted' }, 'PROFILE VIEW (vertical exaggerated)'));
    svg.append(s('rect', { x: 0, y: 392, width: 820, height: 38, class: 's-ground' }), s('line', { x1: 0, y1: 392, x2: 820, y2: 392, class: 's-groundline' }));
    svg.append(s('rect', { x: 470, y: 388, width: 230, height: 5, class: 's-runway' }));
    svg.append(s('path', { d: 'M525 392 L40 262 L40 282 Z', class: 's-s90', opacity: 0.8 }), s('path', { d: 'M525 392 L40 282 L40 302 Z', class: 's-s150', opacity: 0.8 }));
    svg.append(s('text', { x: 50, y: 258, class: 's-muted', style: 'fill:var(--c90)' }, '90 Hz above'));
    svg.append(s('text', { x: 50, y: 318, class: 's-muted', style: 'fill:var(--c150)' }, '150 Hz below'));
    hot('path', 'Glide path', [s('path', { d: 'M520 392 L40 280', 'stroke-width': 14, stroke: 'transparent', class: 's-hl' }), s('line', { x1: 525, y1: 392, x2: 40, y2: 282, class: 's-path' })]);
    const plane = s('g', { transform: 'translate(250,331) rotate(13)' }, planeSide(1.2));
    svg.append(plane);
    const cone = (key, x, label) => hot(key, label, [s('rect', { x: x - 22, y: 250, width: 44, height: 142, rx: 4, class: 's-hl' }), s('path', { d: `M${x} 392 L${x - 18} 260 L${x + 18} 260 Z`, fill: 'var(--muted)', opacity: 0.18 }), s('rect', { x: x - 3, y: 386, width: 6, height: 6, class: 's-ant' })]);
    cone('om', 110, 'Outer Marker');
    cone('mm', 360, 'Middle Marker');
    cone('im', 402, 'Inner Marker');
    hot('gs', 'Glide slope mast', [s('rect', { x: 513, y: 352, width: 24, height: 42, rx: 3, class: 's-hl' }), s('line', { x1: 525, y1: 392, x2: 525, y2: 360, stroke: 'var(--text)', 'stroke-width': 3 })]);
    hot('loc', 'Localizer array', [s('rect', { x: 736, y: 368, width: 28, height: 26, rx: 3, class: 's-hl' }), s('rect', { x: 744, y: 378, width: 12, height: 14, class: 's-ant' })]);

    const panel = h('div', { class: 'info-panel', 'aria-live': 'polite' });
    function select(key) {
      svg.querySelectorAll('.s-hot').forEach((g) => g.classList.toggle('sel', g.dataset.key === key));
      const [t, d] = INFO[key];
      panel.innerHTML = '';
      panel.append(h('h5', {}, t), h('p', {}, d));
    }
    body.append(svg, h('div', { style: 'margin-top:12px' }, panel));
    select('loc');
  };

  /* ---------- Marker beacon fly-through with lights and audio ---------- */
  ILS.diagrams.markerBeacons = function (el) {
    const body = frame(el, 'Marker beacon fly-through', 'Press Fly. Turn on sound to hear the tones (keep volume low).');
    const W = 820, G = 190, X0 = 790, PX_NM = 125;
    const MARKERS = [
      { key: 'OM', name: 'Outer', d: 4.8, color: '#3b6fd8', hz: 400, pat: [[0.375, 1], [0.125, 0]], code: 'dashes – – –' },
      { key: 'MM', name: 'Middle', d: 0.58, color: '#e0a100', hz: 1300, pat: [[0.1, 1], [0.1, 0], [0.3, 1], [0.1, 0]], code: 'dot-dash · – · –' },
      { key: 'IM', name: 'Inner', d: 0.17, color: '#e8edf3', hz: 3000, pat: [[0.08, 1], [0.087, 0]], code: 'dots · · · ·' },
    ];
    const xOf = (d) => X0 - d * PX_NM;
    const altFt = (d) => 50 + d * FT_PER_NM * Math.tan((3 * Math.PI) / 180);
    const yOf = (ft) => G - ft * 0.068;
    const svg = s('svg', { viewBox: `0 0 ${W} 230`, class: 'dg-svg', role: 'img', 'aria-label': 'Aircraft descending over marker beacons' });
    svg.append(s('rect', { x: 0, y: 0, width: W, height: 230, class: 's-sky' }), s('rect', { x: 0, y: G, width: W, height: 40, class: 's-ground' }), s('line', { x1: 0, y1: G, x2: W, y2: G, class: 's-groundline' }));
    svg.append(s('rect', { x: X0, y: G - 3, width: 30, height: 4, class: 's-runway' }));
    svg.append(s('line', { x1: xOf(6.2), y1: yOf(altFt(6.2)), x2: X0, y2: yOf(50), class: 's-path' }));
    MARKERS.forEach((m) => {
      const x = xOf(m.d);
      svg.append(s('path', { d: `M${x} ${G} L${x - 30} 20 L${x + 30} 20 Z`, fill: m.color, opacity: 0.18 }));
      svg.append(s('text', { x, y: G + 16, class: 's-text', 'text-anchor': 'middle' }, m.key));
      svg.append(s('text', { x, y: G + 30, class: 's-muted', 'text-anchor': 'middle' }, `${m.d >= 1 ? m.d + ' NM' : Math.round(m.d * FT_PER_NM / 100) * 100 + ' ft'}`));
    });
    for (let n = 1; n <= 6; n++) svg.append(s('text', { x: xOf(n), y: 222, class: 's-muted', 'text-anchor': 'middle' }, `${n} NM`));
    const plane = s('g', {}, planeSide(1.1));
    svg.append(plane);

    // marker light panel
    const lamps = {};
    const panel = h('div', { style: 'display:flex;gap:14px;align-items:center;justify-content:center;padding:10px;background:var(--inst-face);border-radius:10px' });
    MARKERS.forEach((m) => {
      const lamp = h('div', { style: `width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-weight:800;color:#111;background:${m.color};opacity:.18;transition:opacity .04s` }, m.key[0]);
      lamps[m.key] = lamp;
      panel.append(lamp);
    });
    const ro = readouts([['d', 'Distance to threshold'], ['alt', 'Height above threshold'], ['mk', 'Marker received']]);
    let d = 6.2, playing = false, speed = 4, last = 0, t = 0, raf = 0;
    let audio = null;
    const sound = h('input', { type: 'checkbox' });
    const playBtn = h('button', { class: 'btn btn-primary btn-sm', type: 'button' }, '▶ Fly');
    const resetBtn = h('button', { class: 'btn btn-sm', type: 'button' }, '↺ Reset');
    const sp = segmented([{ label: '1×', value: 1 }, { label: '4×', value: 4 }, { label: '10×', value: 10 }], speed, (v) => (speed = v), 'Playback speed');
    playBtn.addEventListener('click', () => { playing = !playing; playBtn.textContent = playing ? '❚❚ Pause' : '▶ Fly'; if (playing) { if (d <= 0) d = 6.2; last = performance.now(); loop(); } });
    resetBtn.addEventListener('click', () => { d = 6.2; draw(); });
    sound.addEventListener('change', () => {
      if (sound.checked && !audio) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        const ctx = new Ctx();
        const master = ctx.createGain(); master.gain.value = 0.08; master.connect(ctx.destination);
        const voices = {};
        MARKERS.forEach((m) => { const o = ctx.createOscillator(); o.frequency.value = m.hz; const g = ctx.createGain(); g.gain.value = 0; o.connect(g); g.connect(master); o.start(); voices[m.key] = g; });
        audio = { ctx, voices };
      }
      if (audio) audio.ctx[sound.checked ? 'resume' : 'suspend']();
    });

    function keyed(m, time) {
      const period = m.pat.reduce((a, p) => a + p[0], 0);
      let r = time % period;
      for (const [dur, on] of m.pat) { if (r < dur) return !!on; r -= dur; }
      return false;
    }
    function draw() {
      const alt = altFt(d);
      plane.setAttribute('transform', `translate(${xOf(d)},${yOf(alt)}) rotate(4)`);
      let active = null;
      MARKERS.forEach((m) => {
        const half = 0.06 + (alt / 1000) * 0.17; // fan widens with height
        const inBeam = Math.abs(d - m.d) < half;
        const on = inBeam && keyed(m, t);
        lamps[m.key].style.opacity = on ? 1 : 0.18;
        if (audio) audio.voices[m.key].gain.setTargetAtTime(on ? 1 : 0, audio.ctx.currentTime, 0.004);
        if (inBeam) active = m;
      });
      ro.set('d', `${d.toFixed(2)} NM`);
      ro.set('alt', `${Math.round(alt)} ft`);
      ro.set('mk', active ? `${active.name} — ${active.hz} Hz ${active.code}` : 'none');
    }
    function loop() {
      if (!playing) { draw(); return; }
      const now = performance.now();
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      t += dt;
      d -= (140 / 3600) * dt * speed;
      if (d <= 0) { d = 0; playing = false; playBtn.textContent = '▶ Fly'; }
      draw();
      raf = requestAnimationFrame(loop);
    }
    body.append(svg, h('div', { class: 'dg-row', style: 'margin-top:12px' },
      h('div', {}, panel, h('div', { class: 'dg-buttons' }, playBtn, resetBtn, sp.wrap, h('label', { class: 'small', style: 'display:flex;gap:6px;align-items:center' }, sound, 'Sound'))),
      ro.wrap));
    draw();
    return () => { playing = false; cancelAnimationFrame(raf); if (audio) audio.ctx.close(); };
  };
})();
