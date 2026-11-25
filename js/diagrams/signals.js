/* Module 2 diagrams: modulation lab and CSB/SBO space modulation. */
(function () {
  const { h, frame, slider, segmented, readouts, ilsIndicator, canvas, chart, clamp, rad } = ILS.util;

  /* ---------- 90/150 Hz modulation lab ---------- */
  ILS.diagrams.modulationLab = function (el) {
    const body = frame(el, 'Modulation lab: 90 Hz, 150 Hz, DDM and SDM', 'Adjust the depth of each tone and watch the receiver respond.');
    let mode = 'loc';
    const NOM = { loc: 20, gs: 40 };
    const FS = { loc: 0.155, gs: 0.175 };
    const ro = readouts([['m90', 'Depth of 90 Hz'], ['m150', 'Depth of 150 Hz'], ['ddm', 'DDM'], ['sdm', 'SDM'], ['ua', 'Indicator current'], ['cmd', 'Indication']]);
    const ind = ilsIndicator({ gs: true });
    const s90 = slider({ label: '90 Hz modulation depth', min: 0, max: 60, step: 0.025, value: 20, unit: '%', onInput: update, format: (v) => v.toFixed(1) + '%' });
    const s150 = slider({ label: '150 Hz modulation depth', min: 0, max: 60, step: 0.025, value: 20, unit: '%', onInput: update, format: (v) => v.toFixed(1) + '%' });
    const modeSeg = segmented([{ label: 'Localizer (20% + 20%)', value: 'loc' }, { label: 'Glide slope (40% + 40%)', value: 'gs' }], mode, (v) => { mode = v; s90.set(NOM[v]); s150.set(NOM[v]); }, 'Receiver mode');
    const preset = (label, fn) => { const b = h('button', { class: 'btn btn-sm', type: 'button' }, label); b.addEventListener('click', fn); return b; };
    const setDDM = (ddm) => { const n = NOM[mode]; s90.set(n + ddm * 50); s150.set(n - ddm * 50); };

    const wave = canvas(h('div'), 170, drawWave);
    const spec = canvas(h('div'), 130, drawSpec);

    function drawWave(ctx, w, hh) {
      const m90 = s90.value / 100, m150 = s150.value / 100;
      const T = 1 / 15; // two 30 Hz frames
      const c = chart(ctx, w, hh, { x: [0, T * 1000], y: [-2.1, 2.1], xticks: [0, 11.1, 22.2, 33.3, 44.4, 55.6, 66.7], xfmt: (t) => t.toFixed(0), yticks: [-2, -1, 0, 1, 2], xlabel: 'time (ms) — one 30 Hz pattern repeats every 33.3 ms', ylabel: 'amplitude', pad: { l: 40 } });
      const env = (tm) => 1 + m90 * Math.sin(2 * Math.PI * 90 * tm) + m150 * Math.sin(2 * Math.PI * 150 * tm);
      // illustrative RF fill (carrier shown at a very low frequency so it is visible)
      c.fn((x) => env(x / 1000) * Math.sin(2 * Math.PI * 1800 * (x / 1000)), c.C.grid, 1, [], 1400);
      c.fn((x) => env(x / 1000), c.C.csb, 2);
      c.fn((x) => -env(x / 1000), c.C.csb, 2);
      c.fn((x) => 1 + m90 * Math.sin(2 * Math.PI * 90 * (x / 1000)) - 0, c.C.c90, 1.2, [4, 3]);
      c.fn((x) => 1 + m150 * Math.sin(2 * Math.PI * 150 * (x / 1000)), c.C.c150, 1.2, [4, 3]);
    }
    function drawSpec(ctx, w, hh) {
      const m90 = s90.value / 100, m150 = s150.value / 100;
      const c = chart(ctx, w, hh, { x: [-200, 200], y: [0, 1.1], xticks: [-150, -90, 0, 90, 150], xfmt: (t) => (t === 0 ? 'f₀' : (t > 0 ? '+' : '') + t + ' Hz'), yticks: [0, 0.5, 1], ylabel: 'relative amplitude', pad: { l: 40, b: 22 } });
      const bar = (x, v, col) => { ctx.fillStyle = col; const bw = 14; ctx.fillRect(c.X(x) - bw / 2, c.Y(v), bw, c.Y(0) - c.Y(v)); };
      bar(0, 1, c.C.csb);
      bar(-90, m90 / 2, c.C.c90); bar(90, m90 / 2, c.C.c90);
      bar(-150, m150 / 2, c.C.c150); bar(150, m150 / 2, c.C.c150);
      ctx.fillStyle = c.C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText('carrier', c.X(0), c.Y(1) - 2);
      ctx.fillText(`m/2 = ${(m90 / 2).toFixed(3)}`, c.X(-90), c.Y(m90 / 2) - 2);
      ctx.fillText(`${(m150 / 2).toFixed(3)}`, c.X(150), c.Y(m150 / 2) - 2);
    }
    function update() {
      const m90 = s90.value, m150 = s150.value;
      const ddm = (m90 - m150) / 100;
      const sdm = (m90 + m150) / 100;
      const fs = FS[mode];
      const valid = sdm >= NOM[mode] / 100; // flag if SDM falls well below nominal
      ro.set('m90', m90.toFixed(1) + '%');
      ro.set('m150', m150.toFixed(1) + '%');
      ro.set('ddm', `${Math.abs(ddm).toFixed(3)} ${ddm > 0.0005 ? '(90 Hz pred.)' : ddm < -0.0005 ? '(150 Hz pred.)' : ''}`);
      ro.set('sdm', `${(sdm * 100).toFixed(1)}%`);
      const uA = (ddm / fs) * 150;
      ro.set('ua', `${Math.abs(uA).toFixed(0)} µA (${Math.min(5, Math.abs(uA) / 30).toFixed(1)} dots)`);
      let cmd;
      if (!valid) cmd = 'FLAG — SDM too low';
      else if (Math.abs(ddm) < 0.002) cmd = mode === 'loc' ? 'On course' : 'On glide path';
      else if (mode === 'loc') cmd = ddm > 0 ? 'Fly right' : 'Fly left';
      else cmd = ddm > 0 ? 'Fly down' : 'Fly up';
      if (Math.abs(ddm) >= fs && valid) cmd += ' (full scale)';
      ro.set('cmd', cmd);
      if (mode === 'loc') { ind.setLoc(uA, valid); ind.setGs(0, false); }
      else { ind.setGs(-uA, valid); ind.setLoc(0, false); }
      wave.render(); spec.render();
    }
    body.append(
      h('div', { class: 'dg-buttons', style: 'margin-top:0' }, modeSeg.wrap),
      h('div', { class: 'dg-row', style: 'margin-top:12px' },
        h('div', {}, wave.el.parentNode, h('div', { class: 'legend' }, h('span', {}, h('i', { style: 'background:var(--csb)' }), 'RF envelope'), h('span', {}, h('i', { style: 'background:var(--c90)' }), '90 Hz component'), h('span', {}, h('i', { style: 'background:var(--c150)' }), '150 Hz component')), spec.el.parentNode),
        h('div', {}, ind.el, h('div', { style: 'margin-top:10px' }, ro.wrap))
      ),
      h('div', { class: 'dg-controls' }, s90.wrap, s150.wrap),
      h('div', { class: 'dg-buttons' }, h('span', { class: 'small' }, 'Presets:'),
        preset('Centered', () => setDDM(0)),
        preset('Half scale', () => setDDM(FS[mode] / 2)),
        preset('Full scale (other side)', () => setDDM(-FS[mode])),
        preset('Low SDM fault', () => { s90.set(NOM[mode] * 0.4); s150.set(NOM[mode] * 0.4); }))
    );
    update();
    return () => { wave.destroy(); spec.destroy(); };
  };

  /* ---------- CSB + SBO space modulation ---------- */
  ILS.diagrams.csbSbo = function (el) {
    const body = frame(el, 'Space modulation: how CSB and SBO patterns create DDM', 'Change the SBO level and phase and watch the course width.');
    const CSB = (a) => Math.max(0.05, Math.cos(rad(a) * 1.4));
    const SBO = (a) => Math.sin(rad(a) * 3.2);
    const K = 2.78; // scales SBO/CSB ratio so nominal half-course = 2.5°
    let level = 1, phase = 0;
    const ddmAt = (a) => 0.4 * clamp(K * level * Math.cos(rad(phase)) * SBO(a) / CSB(a), -1, 1);
    const ro = readouts([['hw', 'Half course width (0.155 DDM)'], ['fw', 'Full course width'], ['ddm25', 'DDM at 2.5° off course'], ['note', 'Effect']]);
    const sl = slider({ label: 'SBO amplitude (relative to nominal)', min: 0.4, max: 2, step: 0.01, value: 1, format: (v) => v.toFixed(2) + '×', onInput: (v) => { level = v; update(); } });
    const sp = slider({ label: 'SBO-to-CSB phase error', min: 0, max: 85, step: 1, value: 0, unit: '°', onInput: (v) => { phase = v; update(); } });
    const top = canvas(h('div'), 190, (ctx, w, hh) => {
      const c = chart(ctx, w, hh, { x: [-35, 35], y: [-1.1, 1.1], xticks: [-35, -20, -10, -2.5, 0, 2.5, 10, 20, 35], xfmt: (t) => t + '°', yticks: [-1, 0, 1], ylabel: 'field', pad: { b: 24 } });
      c.band(-35, 0, c.C.c90s); c.band(0, 35, c.C.c150s);
      c.text(-33, 0.95, '← 90 Hz side (pilot\'s left)', c.C.c90, 'left');
      c.text(33, 0.95, '150 Hz side →', c.C.c150, 'right');
      c.fn(CSB, c.C.csb, 2.4);
      c.fn((a) => -level * Math.cos(rad(phase)) * SBO(a), c.C.sbo, 2.4, [6, 4]);
    });
    const bot = canvas(h('div'), 190, (ctx, w, hh) => {
      const c = chart(ctx, w, hh, { x: [-12, 12], y: [-0.42, 0.42], xticks: [-12, -10, -5, -2.5, 0, 2.5, 5, 10, 12], xfmt: (t) => t + '°', yticks: [-0.4, -0.155, 0, 0.155, 0.4], yfmt: (v) => v.toFixed(3), xlabel: 'azimuth from course line (degrees)', ylabel: 'DDM' });
      const hw = halfWidth();
      if (hw) c.band(-hw, hw, c.C.surface2);
      c.hline(0.155, c.C.muted, [4, 4]); c.hline(-0.155, c.C.muted, [4, 4]);
      c.fn((a) => -ddmAt(a), c.C.primary, 2.6);
      if (hw) { c.vline(-hw, c.C.success, [3, 3]); c.vline(hw, c.C.success, [3, 3], `course sector ${(2 * hw).toFixed(2)}°`); }
      c.text(-11.5, 0.36, '90 Hz predominant', c.C.c90, 'left');
      c.text(11.5, -0.36, '150 Hz predominant', c.C.c150, 'right');
    });
    function halfWidth() {
      if (Math.abs(ddmAt(12)) < 0.155) return null;
      let lo = 0, hi = 12;
      for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (Math.abs(ddmAt(mid)) < 0.155) lo = mid; else hi = mid; }
      return (lo + hi) / 2;
    }
    function update() {
      const hw = halfWidth();
      ro.set('hw', hw ? hw.toFixed(2) + '°' : '> 12° (no usable course)');
      ro.set('fw', hw ? (2 * hw).toFixed(2) + '°' : '—');
      ro.set('ddm25', Math.abs(ddmAt(2.5)).toFixed(3));
      const eff = level * Math.cos(rad(phase));
      ro.set('note', Math.abs(eff - 1) < 0.03 ? 'Nominal course' : eff > 1 ? 'Course narrower (more sensitive)' : 'Course wider (less sensitive)');
      top.render(); bot.render();
    }
    body.append(
      h('div', { class: 'dg-row' },
        h('div', {}, top.el.parentNode,
          h('div', { class: 'legend' }, h('span', {}, h('i', { style: 'background:var(--csb)' }), 'CSB pattern (carrier + sidebands)'), h('span', {}, h('i', { style: 'background:var(--sbo)' }), 'SBO pattern (sidebands only, reverses phase across centerline)')),
          bot.el.parentNode),
        ro.wrap),
      h('div', { class: 'dg-controls' }, sl.wrap, sp.wrap)
    );
    update();
    return () => { top.destroy(); bot.destroy(); };
  };
})();
