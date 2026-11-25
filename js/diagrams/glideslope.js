/* Module 4 diagrams: glide path calculator, image-theory patterns, glide slope simulator. */
(function () {
  const { h, s, frame, slider, segmented, readouts, ilsIndicator, canvas, chart, draggable, planeSide, clamp, rad, deg, FT_PER_NM } = ILS.util;
  const C_LIGHT = 299792458;

  /**
   * Null-reference glide slope model over a perfect, flat ground plane.
   * s = sin(θ)/sin(θ0). SBO antenna at H gives sin(πs); CSB at H/2 gives sin(πs/2).
   * Ratio SBO/CSB = 2cos(πs/2). k scales so DDM = 0.0875 at 0.88·θ0 (0.12θ below path).
   */
  const GS_K = 0.0875 / (2 * Math.cos((Math.PI / 2) * (Math.sin(rad(0.88 * 3)) / Math.sin(rad(3)))));
  function gsModel(thetaDeg, theta0Deg) {
    const sr = Math.sin(rad(thetaDeg)) / Math.sin(rad(theta0Deg));
    const csb = Math.abs(Math.sin((Math.PI * sr) / 2));
    const sbo = Math.sin(Math.PI * sr);
    const ddm = 2 * GS_K * Math.cos((Math.PI * sr) / 2); // + = 150 Hz predominant (fly up)
    return { csb, sbo, ddm, sr };
  }
  ILS.gsModel = gsModel;
  const falseAngles = (t0) => ({ null1: deg(Math.asin(Math.min(1, 2 * Math.sin(rad(t0))))), false1: deg(Math.asin(Math.min(1, 3 * Math.sin(rad(t0))))), null2: deg(Math.asin(Math.min(1, 4 * Math.sin(rad(t0))))), false2: deg(Math.asin(Math.min(1, 5 * Math.sin(rad(t0))))) });

  /* ---------- Glide path geometry calculator ---------- */
  ILS.diagrams.gsCalculator = function (el) {
    const body = frame(el, 'Glide path geometry calculator', 'Heights assume flat terrain and a straight path.');
    let ang = 3, setback = 1000, dist = 5, gs = 140;
    const ro = readouts([['tch', 'Threshold crossing height (approx.)'], ['fpn', 'Height gain per NM'], ['hat', 'Height above threshold'], ['rod', 'Rate of descent'], ['hs', 'Half-sector (0.12θ)'], ['fsd', 'Full-scale (±0.24θ) at this point']]);
    const sliders = [
      slider({ label: 'Glide path angle θ', min: 2.5, max: 4, step: 0.05, value: ang, format: (v) => v.toFixed(2) + '°', onInput: (v) => { ang = v; update(); } }),
      slider({ label: 'GS antenna distance past threshold', min: 750, max: 1250, step: 25, value: setback, format: (v) => v + ' ft', onInput: (v) => { setback = v; update(); } }),
      slider({ label: 'Aircraft distance from threshold', min: 0, max: 10, step: 0.1, value: dist, format: (v) => v.toFixed(1) + ' NM', onInput: (v) => { dist = v; update(); } }),
      slider({ label: 'Groundspeed', min: 80, max: 180, step: 5, value: gs, format: (v) => v + ' kt', onInput: (v) => { gs = v; update(); } }),
    ];
    const svg = s('svg', { viewBox: '0 0 820 220', class: 'dg-svg', role: 'img', 'aria-label': 'Side view of glide path and full-scale limits' });
    svg.append(s('rect', { x: 0, y: 0, width: 820, height: 220, class: 's-sky' }), s('rect', { x: 0, y: 190, width: 820, height: 30, class: 's-ground' }), s('line', { x1: 0, y1: 190, x2: 820, y2: 190, class: 's-groundline' }));
    const wedge = s('path', { fill: 'var(--primary-soft)', stroke: 'none' });
    const path = s('line', { class: 's-path' });
    const rwy = s('rect', { y: 187, height: 4, class: 's-runway' });
    const mast = s('line', { y1: 190, y2: 172, stroke: 'var(--text)', 'stroke-width': 3 });
    const plane = s('g', {}, planeSide(1));
    const hLine = s('line', { class: 's-dash' });
    const hTxt = s('text', { class: 's-text' });
    const tchTxt = s('text', { class: 's-muted', 'text-anchor': 'end' });
    svg.append(wedge, path, rwy, mast, hLine, hTxt, tchTxt, plane);
    const thrX = 700;
    function update() {
      const t = Math.tan(rad(ang));
      const tch = setback * t;
      const hat = tch + dist * FT_PER_NM * t;
      ro.set('tch', `${tch.toFixed(0)} ft`);
      ro.set('fpn', `${(FT_PER_NM * t).toFixed(0)} ft/NM`);
      ro.set('hat', `${hat.toFixed(0)} ft`);
      ro.set('rod', `${Math.round((gs * FT_PER_NM / 60) * t)} ft/min`);
      ro.set('hs', `±${(0.12 * ang).toFixed(2)}°`);
      const r = dist * FT_PER_NM + setback;
      const fs = r * (Math.tan(rad(ang * 1.24)) - t);
      ro.set('fsd', `≈ ±${fs.toFixed(0)} ft vertical`);
      // drawing: 10 NM across, vertical exaggeration
      const pxNm = 66, vx = 0.045;
      const gx = thrX + (setback / FT_PER_NM) * pxNm;
      const X = (dNm) => gx - dNm * pxNm; // distance from GS antenna
      const Y = (ft) => 190 - ft * vx;
      const far = 11;
      const ftAt = (dNm, a) => dNm * FT_PER_NM * Math.tan(rad(a));
      wedge.setAttribute('d', `M${gx} 190 L${X(far)} ${Y(ftAt(far, ang * 1.24))} L${X(far)} ${Y(ftAt(far, ang * 0.76))} Z`);
      path.setAttribute('x1', gx); path.setAttribute('y1', 190); path.setAttribute('x2', X(far)); path.setAttribute('y2', Y(ftAt(far, ang)));
      rwy.setAttribute('x', thrX); rwy.setAttribute('width', 110);
      mast.setAttribute('x1', gx); mast.setAttribute('x2', gx);
      const dA = dist + setback / FT_PER_NM;
      const px = X(dA), py = Y(hat);
      plane.setAttribute('transform', `translate(${px},${py - 4}) rotate(5)`);
      hLine.setAttribute('x1', px); hLine.setAttribute('x2', px); hLine.setAttribute('y1', py + 4); hLine.setAttribute('y2', 190);
      hTxt.setAttribute('x', px + 8); hTxt.setAttribute('y', Math.min(180, (py + 190) / 2)); hTxt.textContent = `${Math.round(hat)} ft`;
      tchTxt.setAttribute('x', thrX - 4); tchTxt.setAttribute('y', Y(tch) - 6); tchTxt.textContent = `TCH ${Math.round(tch)} ft`;
    }
    body.append(svg, h('div', { class: 'legend' }, h('span', {}, h('i', { style: 'background:var(--success)' }), 'glide path'), h('span', {}, h('i', { style: 'background:var(--primary-soft);height:10px' }), 'full-scale deflection limits (±0.24θ)'), h('span', {}, 'Vertical scale exaggerated')),
      h('div', { class: 'dg-row', style: 'margin-top:12px' }, h('div', { class: 'dg-controls', style: 'margin-top:0' }, sliders.map((x) => x.wrap)), ro.wrap));
    update();
  };

  /* ---------- Image theory: vertical patterns of a null-reference GS ---------- */
  ILS.diagrams.gsPatterns = function (el) {
    const body = frame(el, 'Image theory: null-reference glide slope patterns', 'Flat, perfectly conducting ground assumed. Positive DDM = fly up.');
    let t0 = 3, f = 332.0;
    const ro = readouts([['lam', 'Wavelength λ'], ['hs', 'Upper (SBO) antenna height H = λ / (2 sin θ)'], ['hc', 'Lower (CSB) antenna height H/2'], ['fa', 'CSB nulls (no usable signal)'], ['fp', 'False paths (DDM = 0)']]);
    const sa = slider({ label: 'Glide path angle θ', min: 2.5, max: 3.5, step: 0.05, value: t0, format: (v) => v.toFixed(2) + '°', onInput: (v) => { t0 = v; update(); } });
    const sf = slider({ label: 'Frequency', min: 329.15, max: 335.0, step: 0.15, value: f, format: (v) => v.toFixed(2) + ' MHz', onInput: (v) => { f = v; update(); } });
    const pat = canvas(h('div'), 180, (ctx, w, hh) => {
      const c = chart(ctx, w, hh, { x: [0, 16], y: [-1.1, 1.1], xticks: [0, 2, 4, 6, 8, 10, 12, 14, 16], xfmt: (t) => t + '°', yticks: [-1, 0, 1], ylabel: 'field', pad: { b: 22 } });
      c.fn((a) => gsModel(a, t0).csb, c.C.csb, 2.4, [], 800);
      c.fn((a) => gsModel(a, t0).sbo, c.C.sbo, 2.4, [6, 4], 800);
      c.vline(t0, c.C.success, [], `θ = ${t0.toFixed(2)}°`, 2);
    });
    const dd = canvas(h('div'), 210, (ctx, w, hh) => {
      const fa = falseAngles(t0);
      const c = chart(ctx, w, hh, { x: [0, 16], y: [-0.5, 0.5], xticks: [0, 2, 4, 6, 8, 10, 12, 14, 16], xfmt: (t) => t + '°', yticks: [-0.4, -0.175, 0, 0.175, 0.4], yfmt: (v) => v.toFixed(3), xlabel: 'elevation angle above the horizon (degrees)', ylabel: 'DDM (+ fly up)' });
      // unusable zones where CSB is weak
      for (let a = 0; a <= 16; a += 0.02) if (gsModel(a, t0).csb < 0.25) c.band(a, a + 0.02, c.C.surface2);
      c.hband(-0.175, 0.175, 'rgba(127,127,127,0.06)');
      c.fn((a) => gsModel(a, t0).ddm, c.C.primary, 2.6, [], 800);
      c.vline(t0, c.C.success, [], 'true path', 2);
      c.vline(fa.false1, c.C.danger, [5, 3], 'false (reversed)');
      if (fa.false2 < 16) c.vline(fa.false2, c.C.danger, [5, 3], 'false');
    });
    function update() {
      const lam = C_LIGHT / (f * 1e6);
      const H = lam / (2 * Math.sin(rad(t0)));
      const fa = falseAngles(t0);
      ro.set('lam', `${lam.toFixed(3)} m (${(lam * 3.2808).toFixed(2)} ft)`);
      ro.set('hs', `${H.toFixed(2)} m (${(H * 3.2808).toFixed(1)} ft)`);
      ro.set('hc', `${(H / 2).toFixed(2)} m (${(H * 1.6404).toFixed(1)} ft)`);
      ro.set('fa', `${fa.null1.toFixed(1)}°, ${fa.null2.toFixed(1)}°`);
      ro.set('fp', `${fa.false1.toFixed(1)}° (reversed), ${fa.false2.toFixed(1)}°`);
      pat.render(); dd.render();
    }
    body.append(
      h('div', { class: 'dg-row' },
        h('div', {}, pat.el.parentNode,
          h('div', { class: 'legend' }, h('span', {}, h('i', { style: 'background:var(--csb)' }), 'CSB (lower antenna, H/2)'), h('span', {}, h('i', { style: 'background:var(--sbo)' }), 'SBO (upper antenna, H)'), h('span', {}, h('i', { style: 'background:var(--surface-3);height:10px' }), 'CSB too weak to use')),
          dd.el.parentNode),
        ro.wrap),
      h('div', { class: 'dg-controls' }, sa.wrap, sf.wrap)
    );
    update();
    return () => { pat.destroy(); dd.destroy(); };
  };

  /* ---------- Glide slope simulator with false paths ---------- */
  ILS.diagrams.glideSlopeSim = function (el) {
    const body = frame(el, 'Glide slope simulator: true and false paths', 'Drag the aircraft up and down. Vertical scale ≈1.5× horizontal.');
    const W = 820, H = 380, GY = 350, XA = 790, T0 = 3;
    const RANGE = 4.5; // NM shown
    const HPX = (XA - 30) / RANGE; // px per NM horizontal
    const VPX = (GY - 20) / (RANGE * Math.tan(rad(16)));
    let pos = { x: XA - 3.5 * HPX, y: GY - 3.5 * Math.tan(rad(2.6)) * VPX };
    const fa = falseAngles(T0);
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'dg-svg', role: 'img', 'aria-label': 'Side view of glide slope with true and false paths' });
    svg.append(s('rect', { x: 0, y: 0, width: W, height: H, class: 's-sky' }));
    const ray = (a, cls, extra = {}) => { const L = XA - 0; return s('line', Object.assign({ x1: XA, y1: GY, x2: XA - L, y2: GY - (L / HPX) * Math.tan(rad(a)) * VPX, class: cls }, extra)); };
    const wedge = (a1, a2, fill) => { const L = XA; return s('path', { d: `M${XA} ${GY} L0 ${GY - (L / HPX) * Math.tan(rad(a1)) * VPX} L0 ${GY - (L / HPX) * Math.tan(rad(a2)) * VPX} Z`, fill }); };
    // weak-CSB bands
    for (let a = 0; a < 17; a += 0.05) if (gsModel(a, T0).csb < 0.25) svg.append(wedge(a, a + 0.05, 'var(--surface-3)'));
    svg.append(wedge(0.45 * T0, 1.75 * T0, 'var(--primary-soft)'));
    svg.append(ray(T0, 's-path', { 'stroke-width': 2.5 }), ray(fa.false1, 's-false'), ray(fa.false2, 's-false'));
    const lbl = (a, t, cls) => { const x = 40, d = (XA - x) / HPX; svg.append(s('text', { x, y: GY - d * Math.tan(rad(a)) * VPX - 5, class: cls }, t)); };
    lbl(T0, `True path ${T0}°`, 's-text');
    lbl(fa.false1, `False path ≈${fa.false1.toFixed(1)}° — REVERSED sensing`, 's-text');
    lbl(fa.false2, `False path ≈${fa.false2.toFixed(1)}° — normal sensing`, 's-text');
    lbl(fa.null1, `≈${fa.null1.toFixed(1)}°: CSB null, flag`, 's-muted');
    svg.append(s('rect', { x: 0, y: GY, width: W, height: H - GY, class: 's-ground' }), s('line', { x1: 0, y1: GY, x2: W, y2: GY, class: 's-groundline' }));
    svg.append(s('rect', { x: XA - 0.165 * HPX, y: GY - 2, width: 0.165 * HPX + 30, height: 4, class: 's-runway' }));
    svg.append(s('line', { x1: XA, y1: GY, x2: XA, y2: GY - 14, stroke: 'var(--text)', 'stroke-width': 3 }), s('text', { x: XA, y: GY + 16, class: 's-text', 'text-anchor': 'middle' }, 'GS'));
    for (let n = 1; n <= 4; n++) svg.append(s('text', { x: XA - n * HPX, y: GY + 16, class: 's-muted', 'text-anchor': 'middle' }, `${n} NM`));
    const plane = s('g', {}, planeSide(1.2));
    svg.append(plane);

    const ind = ilsIndicator({ gs: true });
    const ro = readouts([['ang', 'Elevation angle'], ['hgt', 'Height above GS site'], ['csb', 'CSB signal level'], ['ddm', 'DDM'], ['ua', 'Deviation'], ['cmd', 'Needle says']]);
    const banner = h('div', { class: 'status-banner ok' }, '');
    function update() {
      pos.x = clamp(pos.x, 20, XA - 30); pos.y = clamp(pos.y, 6, GY - 2);
      const dNm = (XA - pos.x) / HPX;
      const hNm = (GY - pos.y) / VPX;
      const a = deg(Math.atan2(hNm, dNm));
      plane.setAttribute('transform', `translate(${pos.x},${pos.y})`);
      const m = gsModel(a, T0);
      const valid = m.csb >= 0.25;
      ro.set('ang', a.toFixed(2) + '°');
      ro.set('hgt', Math.round(hNm * FT_PER_NM) + ' ft');
      ro.set('csb', (20 * Math.log10(Math.max(1e-3, m.csb))).toFixed(1) + ' dB');
      ind.setLoc(0, true);
      if (!valid) {
        ro.set('ddm', '—'); ro.set('ua', '—'); ro.set('cmd', 'GS flag');
        ind.setGs(0, false);
        banner.className = 'status-banner warn'; banner.textContent = 'Weak or no glide slope signal — the receiver flags.';
        return;
      }
      const uA = (m.ddm / 0.175) * 150;
      ro.set('ddm', `${Math.abs(m.ddm).toFixed(3)} ${m.ddm > 0 ? '(150 Hz)' : '(90 Hz)'}`);
      ro.set('ua', `${Math.min(999, Math.abs(uA)).toFixed(0)} µA${Math.abs(uA) >= 150 ? ' (pegged)' : ''}`);
      ro.set('cmd', Math.abs(uA) < 8 ? 'On path' : uA > 0 ? 'Fly up ↑' : 'Fly down ↓');
      ind.setGs(uA, true);
      const near = (b) => Math.abs(a - b) < 0.9;
      if (Math.abs(a - T0) < 0.36) { banner.className = 'status-banner ok'; banner.textContent = 'Within the true glide path sector. Needle sense is correct.'; }
      else if (near(fa.false1)) { banner.className = 'status-banner bad'; banner.textContent = `Near the ${fa.false1.toFixed(1)}° false path: the needle can center here, and sensing is reversed!`; }
      else if (near(fa.false2)) { banner.className = 'status-banner bad'; banner.textContent = `Near the ${fa.false2.toFixed(1)}° false path: a centered needle, far too steep.`; }
      else if (a < T0) { banner.className = 'status-banner ok'; banner.textContent = 'Below the path: fly-up indication. Intercept from here.'; }
      else if (a < fa.null1) { banner.className = 'status-banner ok'; banner.textContent = 'Above the path: fly-down indication.'; }
      else { banner.className = 'status-banner warn'; banner.textContent = 'Well above the service volume: indications are not reliable.'; }
    }
    draggable(svg, plane, (x, y) => { pos = { x, y }; update(); });
    const place = (label, dNm, a) => { const b = h('button', { class: 'btn btn-sm', type: 'button' }, label); b.addEventListener('click', () => { pos = { x: XA - dNm * HPX, y: GY - dNm * Math.tan(rad(a)) * VPX }; update(); }); return b; };
    body.append(
      banner,
      h('div', { class: 'dg-row' }, h('div', {}, svg, h('div', { class: 'legend' }, h('span', {}, h('i', { style: 'background:var(--primary-soft);height:10px' }), 'service volume 0.45θ – 1.75θ'), h('span', {}, h('i', { style: 'background:var(--surface-3);height:10px' }), 'CSB null region'), h('span', {}, h('i', { style: 'background:var(--danger)' }), 'false paths'))),
        h('div', {}, ind.el, h('div', { style: 'margin-top:10px' }, ro.wrap))),
      h('div', { class: 'dg-buttons' }, h('span', { class: 'small' }, 'Place aircraft:'),
        place('On path, 3 NM', 3, T0), place('Below path', 3.5, 2.2), place('Just below 9° false path', 1.5, fa.false1 - 0.6), place('Just above 9° false path', 1.5, fa.false1 + 0.6))
    );
    update();
  };
})();
