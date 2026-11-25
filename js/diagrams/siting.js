/* Module 5 diagrams: multipath course bends and ILS critical areas. */
(function () {
  const { h, s, frame, segmented, readouts, canvas, chart, draggable, clamp, deg, FT_PER_NM } = ILS.util;

  /* ---------- Multipath: reflector-induced course bends ---------- */
  ILS.diagrams.multipathSim = function (el) {
    const body = frame(el, 'Multipath: how a reflector bends the localizer course', 'Drag the orange reflector. The trace shows what an aircraft on the extended centerline would see.');
    const LAMBDA = 299792458 / 110e6 * 3.2808; // ft at 110 MHz
    const THR = -11000; // threshold x (ft); localizer at origin
    const HALF = 1.82; // half course width, degrees
    const ARRAYS = { wide: 32, medium: 18, narrow: 10 };
    const SIZES = { hangar: 0.22, heavy: 0.12, small: 0.04 };
    let arr = 'wide', size = 'hangar';
    let refl = { x: -4200, y: -1400 };

    // view mapping (ft -> px)
    const W = 820, H = 300, X0 = -17000, X1 = 1500, Y0 = -3000;
    const SX = W / (X1 - X0);
    const px = (x) => (x - X0) * SX, py = (y) => (y - Y0) * SX;
    const ftX = (p) => p / SX + X0, ftY = (p) => p / SX + Y0;
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'dg-svg', role: 'img', 'aria-label': 'Top view of airport with a movable reflector' });
    svg.append(s('rect', { x: 0, y: 0, width: W, height: H, class: 's-grass' }));
    const beam = s('path', { fill: 'var(--primary-soft)', opacity: 0.8 });
    svg.append(beam);
    svg.append(s('rect', { x: px(THR), y: py(-75), width: px(-1000) - px(THR), height: Math.max(3, 150 * SX), class: 's-runway' }));
    svg.append(s('line', { x1: 0, y1: py(0), x2: px(0), y2: py(0), class: 's-dash' }));
    svg.append(s('rect', { x: px(0) - 2, y: py(-60), width: 5, height: 120 * SX + 4, class: 's-ant' }), s('text', { x: px(0) + 6, y: py(0) - 8, class: 's-text' }, 'LOC'));
    svg.append(s('text', { x: px(THR), y: py(0) + 22, class: 's-muted', 'text-anchor': 'middle' }, 'threshold'));
    svg.append(s('text', { x: 12, y: 20, class: 's-muted' }, '← approach'));
    const rays = s('path', { class: 's-dash', stroke: 'var(--warn)' });
    svg.append(rays);
    const handle = s('g', {}, s('rect', { x: -14, y: -9, width: 28, height: 18, rx: 3, class: 's-handle' }));
    svg.append(handle);
    const sb = FT_PER_NM * SX;
    svg.append(s('path', { d: `M14 ${H - 18} v6 h${sb} v-6`, class: 's-line' }), s('text', { x: 14 + sb / 2, y: H - 22, class: 's-muted', 'text-anchor': 'middle' }, '1 NM'));

    const ro = readouts([['pos', 'Reflector position'], ['ang', 'Bearing from localizer'], ['illum', 'Illumination (CSB pattern)'], ['rho', 'Reflected / direct amplitude'], ['max', 'Worst filtered bend'], ['verdict', 'CAT I structure check']]);
    const arrSeg = segmented([{ label: '8-element (wide)', value: 'wide' }, { label: '14-element', value: 'medium' }, { label: '20+ element (narrow)', value: 'narrow' }], arr, (v) => { arr = v; update(); }, 'Antenna array');
    const sizeSeg = segmented([{ label: 'Large hangar', value: 'hangar' }, { label: 'Heavy aircraft', value: 'heavy' }, { label: 'Small aircraft', value: 'small' }], size, (v) => { size = v; update(); }, 'Reflector');

    const pattern = (aDeg) => Math.max(0.03, Math.exp(-Math.pow(aDeg / ARRAYS[arr], 2)));
    let trace = { d: [], raw: [], filt: [] };
    function compute() {
      const r1 = Math.hypot(refl.x, refl.y);
      const phiR = deg(Math.atan2(refl.y, -refl.x)); // + = right of course for arriving aircraft... y>0 is pilot's right
      const mag = ILS.locDdmMag(phiR, HALF);
      const ddmR = mag == null ? 0.2 * Math.sign(phiR || 1) : (phiR < 0 ? mag : -mag); // + = 90 Hz
      const illum = pattern(Math.abs(phiR));
      const STEP = 5, N = Math.round((6 * FT_PER_NM) / STEP);
      const d = [], raw = [];
      let rhoFar = 0;
      for (let i = 0; i <= N; i++) {
        const dist = i * STEP;
        const ax = THR - dist;
        const L1 = -ax;
        const r2 = Math.hypot(ax - refl.x, refl.y);
        const rho = Math.min(0.6, SIZES[size] * illum * Math.min(4, (2000 * L1) / (r1 * r2)));
        const delta = (2 * Math.PI * (r1 + r2 - L1)) / LAMBDA;
        const c = Math.cos(delta);
        const ddm = (rho * c * ddmR) / (1 + rho * c);
        d.push(dist / FT_PER_NM);
        raw.push((ddm / 0.155) * 150);
        if (i === N) rhoFar = rho;
      }
      // receiver/airframe response: ~1 s moving average at 140 kt (≈236 ft)
      const win = Math.round(236 / STEP);
      const filt = new Array(raw.length);
      let acc = 0;
      for (let i = 0; i < raw.length; i++) {
        acc += raw[i];
        if (i >= win) acc -= raw[i - win];
        filt[i] = acc / Math.min(i + 1, win);
      }
      // shift to center the window
      const half = Math.floor(win / 2);
      const centered = filt.map((_, i) => filt[Math.min(raw.length - 1, i + half)]);
      trace = { d, raw, filt: centered, phiR, illum, rhoFar };
    }
    const tol = (dNm) => { // CAT I localizer course structure (approx.), µA
      const A = 4, B = 3500 / FT_PER_NM;
      if (dNm >= A) return 30;
      if (dNm >= B) return 15 + ((dNm - B) / (A - B)) * 15;
      return 15;
    };
    const plot = canvas(h('div'), 230, (ctx, w, hh) => {
      const lim = Math.max(45, Math.min(160, Math.ceil(Math.max(...trace.raw.map(Math.abs), 10) / 15) * 15));
      const c = chart(ctx, w, hh, { x: [6, 0], y: [-lim, lim], xticks: [6, 5, 4, 3, 2, 1, 0], xfmt: (t) => t + ' NM', yticks: [-lim, -30, -15, 0, 15, 30, lim].filter((v, i, a) => a.indexOf(v) === i && Math.abs(v) <= lim), xlabel: 'distance from threshold (aircraft flying left → right)', ylabel: 'course deviation (µA)' });
      const env = []; for (let x = 0; x <= 6; x += 0.05) env.push([x, tol(x)]);
      c.line(env, c.C.success, 1.2, [5, 3]); c.line(env.map(([x, y]) => [x, -y]), c.C.success, 1.2, [5, 3]);
      c.vline(4, c.C.muted, [2, 3], 'A'); c.vline(3500 / FT_PER_NM, c.C.muted, [2, 3], 'B');
      const step = 3;
      const rawPts = [], filtPts = [];
      for (let i = 0; i < trace.d.length; i += step) { rawPts.push([trace.d[i], trace.raw[i]]); }
      for (let i = 0; i < trace.d.length; i += step) filtPts.push([trace.d[i], trace.filt[i]]);
      c.line(rawPts, c.C.border, 1);
      c.line(filtPts, c.C.primary, 2.4);
    });
    function update() {
      refl.x = clamp(refl.x, X0 + 300, X1 - 300); refl.y = clamp(refl.y, Y0 + 200, -Y0 - 200);
      handle.setAttribute('transform', `translate(${px(refl.x)},${py(refl.y)})`);
      const bw = ARRAYS[arr];
      const len = 20000;
      const t = Math.tan((Math.min(60, bw * 1.3) * Math.PI) / 180);
      beam.setAttribute('d', `M${px(0)} ${py(0)} L${px(-len)} ${py(-len * t)} L${px(-len)} ${py(len * t)} Z`);
      rays.setAttribute('d', `M${px(0)} ${py(0)} L${px(refl.x)} ${py(refl.y)} L${px(THR - 2 * FT_PER_NM)} ${py(0)}`);
      compute();
      ro.set('pos', `${Math.round(-refl.x).toLocaleString()} ft from LOC, ${Math.abs(Math.round(refl.y)).toLocaleString()} ft ${refl.y < 0 ? 'left' : 'right'}`);
      ro.set('ang', `${Math.abs(trace.phiR).toFixed(1)}° ${trace.phiR < 0 ? 'L' : 'R'}`);
      ro.set('illum', `${(20 * Math.log10(trace.illum)).toFixed(1)} dB`);
      ro.set('rho', trace.rhoFar.toFixed(3));
      let worst = 0, fail = false;
      trace.d.forEach((x, i) => { const v = Math.abs(trace.filt[i]); if (v > worst) worst = v; if (v > tol(x)) fail = true; });
      ro.set('max', `${worst.toFixed(1)} µA`);
      ro.set('verdict', fail ? 'EXCEEDS tolerance' : 'Within tolerance');
      plot.render();
    }
    draggable(svg, handle, (x, y) => { refl = { x: ftX(x), y: ftY(y) }; update(); });
    body.append(svg,
      h('div', { class: 'dg-buttons' }, h('span', { class: 'small' }, 'Array:'), arrSeg.wrap, h('span', { class: 'small' }, 'Reflector:'), sizeSeg.wrap),
      h('div', { class: 'dg-row', style: 'margin-top:12px' }, h('div', {}, plot.el.parentNode,
        h('div', { class: 'legend' }, h('span', {}, h('i', { style: 'background:var(--border)' }), 'raw (fast scalloping)'), h('span', {}, h('i', { style: 'background:var(--primary)' }), 'filtered (~1 s response)'), h('span', {}, h('i', { style: 'background:var(--success)' }), 'CAT I course structure limit (approx.)'))),
        ro.wrap));
    update();
    return () => plot.destroy();
  };

  /* ---------- Critical areas ---------- */
  ILS.diagrams.criticalAreaMap = function (el) {
    const body = frame(el, 'ILS critical areas and hold lines', 'Toggle the weather and move the taxiing aircraft.');
    let lowWx = true, spot = 'clear';
    const svg = s('svg', { viewBox: '0 0 820 300', class: 'dg-svg', role: 'img', 'aria-label': 'Airport diagram showing localizer and glide slope critical areas' });
    svg.append(s('rect', { x: 0, y: 0, width: 820, height: 300, class: 's-grass' }));
    // runway and taxiway
    svg.append(s('rect', { x: 120, y: 130, width: 560, height: 26, class: 's-runway' }), s('line', { x1: 126, y1: 143, x2: 674, y2: 143, class: 's-cl' }));
    svg.append(s('rect', { x: 120, y: 214, width: 560, height: 14, fill: 'var(--surface-3)' }));
    [200, 420, 640].forEach((x) => svg.append(s('rect', { x, y: 156, width: 14, height: 60, fill: 'var(--surface-3)' })));
    // critical areas
    const locCA = s('path', { d: 'M790 143 L690 98 L560 98 L560 188 L690 188 Z', class: 's-crit' });
    const gsCA = s('rect', { x: 150, y: 70, width: 140, height: 58, class: 's-crit' });
    svg.append(locCA, gsCA);
    svg.append(s('text', { x: 620, y: 92, class: 's-text', 'text-anchor': 'middle' }, 'Localizer critical area'), s('text', { x: 220, y: 64, class: 's-text', 'text-anchor': 'middle' }, 'Glide slope critical area'));
    // antennas
    svg.append(s('rect', { x: 786, y: 126, width: 6, height: 34, class: 's-ant' }), s('text', { x: 780, y: 120, class: 's-text', 'text-anchor': 'end' }, 'LOC'));
    svg.append(s('circle', { cx: 270, cy: 100, r: 6, class: 's-ant' }), s('text', { x: 282, y: 104, class: 's-text' }, 'GS'));
    svg.append(s('text', { x: 20, y: 147, class: 's-muted' }, '← arrivals'));
    // hold lines
    const holdLine = (x, y, w, label) => svg.append(s('rect', { x, y, width: w, height: 4, fill: 'var(--warn)' }), s('text', { x: x + w + 4, y: y + 5, class: 's-muted' }, label));
    holdLine(200, 196, 14, 'ILS hold'); holdLine(640, 196, 14, 'ILS hold');
    holdLine(420, 170, 14, 'runway hold');
    const plane = s('g', {}, ILS.util.planeShape(1.1));
    svg.append(plane);
    const SPOTS = {
      clear: { t: 'translate(330,221)', txt: 'Holding on the parallel taxiway, clear of both critical areas. No effect on the signal.', bad: false, area: null },
      gs: { t: 'translate(207,108) rotate(-90)', txt: 'Inside the glide slope critical area, in front of the antenna. The tail and fuselage reflect the ground-plane signal: the path angle and structure can be disturbed for arriving aircraft.', bad: true, area: 'gs' },
      loc: { t: 'translate(647,178) rotate(-90)', txt: 'Past the ILS hold line, inside the localizer critical area between the array and the runway. Reflections and blockage can cause large course bends in the final approach.', bad: true, area: 'loc' },
    };
    const panel = h('div', { class: 'info-panel', 'aria-live': 'polite' });
    const wxSeg = segmented([{ label: 'Ceiling < 800 ft or vis < 2 SM', value: true }, { label: 'At or above 800 ft and 2 SM', value: false }], lowWx, (v) => { lowWx = v; update(); }, 'Weather');
    const spotSeg = segmented([{ label: 'Parallel taxiway', value: 'clear' }, { label: 'In GS critical area', value: 'gs' }, { label: 'In LOC critical area', value: 'loc' }], spot, (v) => { spot = v; update(); }, 'Aircraft position');
    function update() {
      const sp = SPOTS[spot];
      plane.setAttribute('transform', sp.t);
      locCA.classList.toggle('on', lowWx); gsCA.classList.toggle('on', lowWx);
      panel.innerHTML = '';
      panel.append(h('h5', {}, lowWx ? 'Critical areas PROTECTED' : 'Critical areas not protected by ATC'), h('p', {}, sp.txt));
      if (sp.bad) panel.append(h('p', { style: 'margin-top:8px' }, lowWx
        ? h('strong', { style: 'color:var(--danger)' }, 'Not permitted when an arriving aircraft is inside the final approach fix — ATC holds traffic short at the ILS hold line.')
        : h('span', {}, 'In good weather ATC does not protect the areas, so momentary needle excursions are possible; pilots on the approach are expected to be visual or aware of possible disturbances.')));
    }
    body.append(svg, h('div', { class: 'dg-buttons' }, h('span', { class: 'small' }, 'Weather:'), wxSeg.wrap), h('div', { class: 'dg-buttons' }, h('span', { class: 'small' }, 'Aircraft:'), spotSeg.wrap), h('div', { style: 'margin-top:12px' }, panel));
    update();
  };
})();
