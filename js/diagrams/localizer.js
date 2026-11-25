/* Module 3 diagrams: localizer course simulator with width tailoring. */
(function () {
  const { h, s, frame, slider, readouts, ilsIndicator, draggable, planeShape, clamp, rad, deg, FT_PER_NM } = ILS.util;

  /** Shared localizer DDM model (magnitude, as a function of angle off course). */
  function locDdmMag(a, halfWidth) {
    a = Math.abs(a);
    const lin = (0.155 * a) / halfWidth;
    if (lin <= 0.18) return lin;
    const a180 = (halfWidth * 0.18) / 0.155;
    if (a <= 10) return 0.18 + ((a - a180) / Math.max(0.1, 10 - a180)) * 0.06;
    if (a <= 35) return 0.24 - ((a - 10) / 25) * 0.05;
    return null; // outside coverage
  }
  ILS.locDdmMag = locDdmMag;

  ILS.diagrams.localizerSim = function (el) {
    const body = frame(el, 'Localizer course simulator', 'Drag the aircraft (or click anywhere). Lateral scale exaggerated 5×.');
    const W = 820, H = 380, CY = 190, XA = 795, K = 5;
    const PX_NM = (XA - 30) / 6.5;
    const PX_FT = PX_NM / FT_PER_NM;
    const SETBACK = 1000;
    let rwyLen = 10000;
    let half = 0; // half course width, degrees
    let pos = { x: XA - 4 * PX_NM - rwyLen * PX_FT, y: CY - 22 };

    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'dg-svg', role: 'img', 'aria-label': 'Top view of a localizer course with a draggable aircraft' });
    svg.append(s('rect', { x: 0, y: 0, width: W, height: H, class: 's-grass' }));
    const sector90 = s('path', { class: 's-s90' }), sector150 = s('path', { class: 's-s150' });
    const clr10 = s('path', { class: 's-dash' });
    svg.append(sector90, sector150, clr10);
    svg.append(s('line', { x1: 0, y1: CY, x2: XA, y2: CY, class: 's-dash' }));
    const rwy = s('rect', { class: 's-runway' });
    const thrLine = s('line', { stroke: 'var(--danger)', 'stroke-width': 2 });
    const thrLabel = s('text', { class: 's-muted', 'text-anchor': 'middle' });
    svg.append(rwy, thrLine, thrLabel);
    const ant = s('g', {}, ...Array.from({ length: 9 }, (_, i) => s('rect', { x: XA - 2, y: CY - 20 + i * 4.6, width: 5, height: 2.6, class: 's-ant' })));
    svg.append(ant, s('text', { x: XA - 6, y: CY - 26, class: 's-text', 'text-anchor': 'end' }, 'LOC'));
    for (let n = 1; n <= 6; n++) svg.append(s('text', { x: XA - n * PX_NM, y: H - 8, class: 's-muted', 'text-anchor': 'middle' }, `${n} NM`), s('line', { x1: XA - n * PX_NM, y1: H - 22, x2: XA - n * PX_NM, y2: H - 18, class: 's-line' }));
    svg.append(s('text', { x: 14, y: 22, class: 's-text', style: 'fill:var(--c90)' }, '90 Hz side — pilot\'s LEFT'), s('text', { x: 14, y: H - 28, class: 's-text', style: 'fill:var(--c150)' }, '150 Hz side — pilot\'s RIGHT'));
    const plane = s('g', {}, planeShape(1.25));
    svg.append(plane);

    const ind = ilsIndicator({ gs: false });
    const ro = readouts([['dist', 'Distance from antenna'], ['thr', 'Distance from threshold'], ['off', 'Lateral offset'], ['ang', 'Angle off course'], ['ddm', 'DDM'], ['ua', 'Deviation'], ['cmd', 'Indication']]);
    const wro = readouts([['ant', 'Antenna to threshold'], ['calc', 'Width for 700 ft at threshold'], ['used', 'Course width used']], true);
    const sl = slider({ label: 'Runway length', min: 5000, max: 14000, step: 250, value: rwyLen, format: (v) => v.toLocaleString() + ' ft', onInput: (v) => { rwyLen = v; layout(); update(); } });

    function layout() {
      const D = rwyLen + SETBACK; // antenna to threshold, ft
      const ideal = 2 * deg(Math.atan(350 / D));
      const used = clamp(ideal, 3, 6);
      half = used / 2;
      wro.set('ant', D.toLocaleString() + ' ft');
      wro.set('calc', ideal.toFixed(2) + '°');
      wro.set('used', used.toFixed(2) + '°' + (ideal > 6 ? ' (capped at 6°)' : ideal < 3 ? ' (raised to 3° minimum)' : ''));
      const L = XA; // px length of sector drawn
      const dy = Math.tan(rad(half)) * (L / PX_FT) * PX_FT * K;
      sector90.setAttribute('d', `M${XA} ${CY} L0 ${CY - dy} L0 ${CY} Z`);
      sector150.setAttribute('d', `M${XA} ${CY} L0 ${CY + dy} L0 ${CY} Z`);
      const d10 = Math.tan(rad(10)) * L * K;
      clr10.setAttribute('d', `M0 ${CY - d10} L${XA} ${CY} L0 ${CY + d10}`);
      const xStop = XA - SETBACK * PX_FT, xThr = xStop - rwyLen * PX_FT;
      const rw = 150 * PX_FT * K;
      rwy.setAttribute('x', xThr); rwy.setAttribute('width', xStop - xThr); rwy.setAttribute('y', CY - rw / 2); rwy.setAttribute('height', rw);
      const tw = 350 * PX_FT * K;
      thrLine.setAttribute('x1', xThr); thrLine.setAttribute('x2', xThr); thrLine.setAttribute('y1', CY - tw); thrLine.setAttribute('y2', CY + tw);
      thrLabel.setAttribute('x', xThr); thrLabel.setAttribute('y', CY - tw - 6);
      thrLabel.textContent = `threshold: ${Math.round(2 * D * Math.tan(rad(half)))} ft wide`;
    }

    function update() {
      pos.x = clamp(pos.x, 10, XA - 12); pos.y = clamp(pos.y, 10, H - 10);
      plane.setAttribute('transform', `translate(${pos.x},${pos.y})`);
      const dxFt = (XA - pos.x) / PX_FT;
      const dyFt = (pos.y - CY) / (PX_FT * K); // + = right of course (pilot's view)
      const a = deg(Math.atan2(dyFt, dxFt));
      const D = rwyLen + SETBACK;
      const mag = locDdmMag(a, half);
      const ddm = mag == null ? null : (a < 0 ? mag : -mag); // + = 90 Hz predominant
      ro.set('dist', (dxFt / FT_PER_NM).toFixed(2) + ' NM');
      ro.set('thr', ((dxFt - D) / FT_PER_NM).toFixed(2) + ' NM');
      ro.set('off', `${Math.abs(Math.round(dyFt))} ft ${dyFt < 0 ? 'left' : 'right'}`);
      ro.set('ang', `${Math.abs(a).toFixed(2)}° ${a < 0 ? 'L' : 'R'}`);
      if (ddm == null) { ro.set('ddm', '—'); ro.set('ua', '—'); ro.set('cmd', 'Outside coverage — FLAG'); ind.setLoc(0, false); return; }
      ro.set('ddm', `${Math.abs(ddm).toFixed(3)} ${ddm > 0 ? '(90 Hz)' : '(150 Hz)'}`);
      const uA = clamp((ddm / 0.155) * 150, -300, 300);
      ro.set('ua', `${Math.abs(uA).toFixed(0)} µA · ${Math.min(5, Math.abs(uA) / 30).toFixed(1)} dots${Math.abs(uA) >= 150 ? ' (pegged)' : ''}`);
      ro.set('cmd', Math.abs(uA) < 8 ? 'On course' : uA > 0 ? 'Fly right →' : '← Fly left');
      ind.setLoc(uA, true);
    }
    draggable(svg, plane, (x, y) => { pos = { x, y }; update(); });
    const preset = (label, fn) => { const b = h('button', { class: 'btn btn-sm', type: 'button' }, label); b.addEventListener('click', () => { fn(); update(); }); return b; };
    const atAngle = (dNmFromThr, aDeg) => {
      const D = rwyLen + SETBACK;
      const dx = dNmFromThr * FT_PER_NM + D;
      pos = { x: XA - dx * PX_FT, y: CY + Math.tan(rad(aDeg)) * dx * PX_FT * K };
    };
    body.append(
      h('div', { class: 'dg-row' }, svg, h('div', {}, ind.el, h('div', { style: 'margin-top:10px' }, ro.wrap))),
      h('div', { class: 'dg-buttons' }, h('span', { class: 'small' }, 'Place aircraft:'),
        preset('On course, 4 NM', () => atAngle(4, 0)),
        preset('Half-scale left', () => atAngle(3, -half / 2)),
        preset('Edge of sector (right)', () => atAngle(3, half)),
        preset('15° off course', () => atAngle(1.5, -15))),
      h('div', { class: 'dg-controls' }, sl.wrap, wro.wrap)
    );
    layout();
    update();
  };
})();
