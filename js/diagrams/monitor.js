/* Module 6 diagram: localizer executive monitor and transmitter changeover. */
(function () {
  const { h, frame, slider, segmented, ilsIndicator } = ILS.util;

  ILS.diagrams.monitorSim = function (el) {
    const body = frame(el, 'Executive monitor simulator (localizer)', 'Inject a fault, then watch the monitor time out, change over, or shut down.');
    // Simplified alarm limits (see lesson table). Shift in ft at threshold, width in %, power in % reduction.
    const LIMITS = {
      I: { shift: 35, width: 17, power: 50, time: 10 },
      II: { shift: 25, width: 17, power: 50, time: 5 },
      III: { shift: 20, width: 17, power: 50, time: 2 },
    };
    let cat = 'I', where = 'tx', active = 1, state = 'normal', timer = 0, elapsed = 0;
    const fault = { shift: 0, width: 0, power: 0 };
    const log = h('ol', { class: 'small', style: 'margin:0;padding-left:20px;max-height:150px;overflow:auto' });
    const banner = h('div', { class: 'status-banner ok' });
    const ind = ilsIndicator({ gs: false });
    const lamp = (label) => {
      const dot = h('span', { style: 'width:12px;height:12px;border-radius:50%;display:inline-block;background:var(--success)' });
      const val = h('span', { class: 'mono' }, '');
      const row = h('div', { class: 'ro' }, h('span', { style: 'display:flex;gap:8px;align-items:center' }, dot, label), val);
      return { row, dot, val };
    };
    const lamps = { shift: lamp('Course position'), width: lamp('Displacement sensitivity (width)'), power: lamp('RF level / clearance') };
    const txBox = (n) => h('div', { style: 'flex:1;border:2px solid var(--border);border-radius:8px;padding:8px 10px;text-align:center;font-weight:700' }, `TX ${n}`);
    const tx1 = txBox(1), tx2 = txBox(2);
    const sShift = slider({ label: 'Course shift at threshold', min: -60, max: 60, step: 1, value: 0, format: (v) => (v > 0 ? '+' : '') + v + ' ft', onInput: (v) => { fault.shift = v; } });
    const sWidth = slider({ label: 'Course width change', min: -40, max: 40, step: 1, value: 0, format: (v) => (v > 0 ? '+' : '') + v + '%', onInput: (v) => { fault.width = v; } });
    const sPower = slider({ label: 'RF power reduction', min: 0, max: 90, step: 1, value: 0, format: (v) => v + '%', onInput: (v) => { fault.power = v; } });
    const catSeg = segmented([{ label: 'CAT I', value: 'I' }, { label: 'CAT II', value: 'II' }, { label: 'CAT III', value: 'III' }], cat, (v) => { cat = v; addLog(`Facility category set to CAT ${v}`); }, 'Facility category');
    const whereSeg = segmented([{ label: 'Fault in TX 1 only', value: 'tx' }, { label: 'Fault in antenna / common path', value: 'ant' }], where, (v) => { where = v; }, 'Fault location');
    const resetBtn = h('button', { class: 'btn btn-sm', type: 'button' }, 'Technician restore (TX 1, clear faults)');
    resetBtn.addEventListener('click', () => { [sShift, sWidth, sPower].forEach((x) => x.set(0)); active = 1; state = 'normal'; timer = 0; addLog('Faults cleared, TX 1 restored to service'); });

    function addLog(t) { log.prepend(h('li', {}, `[${elapsed.toFixed(1)} s] ${t}`)); }
    function faultApplies() { return state !== 'shutdown' && (where === 'ant' || active === 1); }
    function measured() {
      const on = faultApplies();
      return { shift: on ? fault.shift : 0, width: on ? fault.width : 0, power: on ? fault.power : 0 };
    }
    function tick() {
      const dt = 0.1; elapsed += dt;
      const L = LIMITS[cat];
      const m = measured();
      const bad = { shift: Math.abs(m.shift) > L.shift, width: Math.abs(m.width) > L.width, power: m.power > L.power };
      const pre = { shift: Math.abs(m.shift) > 0.7 * L.shift, width: Math.abs(m.width) > 0.7 * L.width, power: m.power > 0.7 * L.power };
      Object.keys(lamps).forEach((k) => {
        const lp = lamps[k];
        lp.dot.style.background = state === 'shutdown' ? 'var(--muted)' : bad[k] ? 'var(--danger)' : pre[k] ? 'var(--warn)' : 'var(--success)';
        const lim = k === 'shift' ? `${L.shift} ft` : k === 'width' ? `${L.width}%` : `${L.power}%`;
        const v = k === 'shift' ? `${m.shift} ft` : k === 'width' ? `${m.width}%` : `−${m.power}%`;
        lp.val.textContent = `${v} / limit ${lim}`;
      });
      const anyBad = bad.shift || bad.width || bad.power;
      if (state !== 'shutdown') {
        if (anyBad) {
          if (timer === 0) addLog(`ALARM on TX ${active}: ${Object.keys(bad).filter((k) => bad[k]).join(', ')} out of tolerance`);
          timer += dt;
          if (timer >= L.time) {
            if (active === 1) { active = 2; timer = 0; addLog('Time limit reached → automatic changeover to standby TX 2'); }
            else { state = 'shutdown'; timer = 0; addLog('Standby also in alarm → facility SHUT DOWN (no radiation)'); }
          }
        } else if (timer > 0) { addLog('Parameter back within limits'); timer = 0; }
      }
      // display
      tx1.style.borderColor = active === 1 && state !== 'shutdown' ? 'var(--success)' : 'var(--border)';
      tx2.style.borderColor = active === 2 && state !== 'shutdown' ? 'var(--success)' : 'var(--border)';
      tx1.style.opacity = active === 1 ? 1 : 0.5; tx2.style.opacity = active === 2 ? 1 : 0.5;
      if (state === 'shutdown') { banner.className = 'status-banner bad'; banner.textContent = 'SHUTDOWN — localizer off the air. Aircraft receivers show the flag.'; ind.setLoc(0, false); }
      else if (anyBad) { banner.className = 'status-banner warn'; banner.textContent = `ALARM on TX ${active} — ${(L.time - timer).toFixed(1)} s until ${active === 1 ? 'changeover' : 'shutdown'}`; }
      else { banner.className = 'status-banner ok'; banner.textContent = `NORMAL — radiating on TX ${active}${active === 2 ? ' (standby, main failed)' : ''}`; }
      if (state !== 'shutdown') {
        // Aircraft on the runway centerline at threshold: a course shifted right (+) puts it left of course → fly right.
        // Half-sector at threshold is nominally 350 ft and scales with the width change.
        const uA = (m.shift / (350 * (1 + m.width / 100))) * 150;
        ind.setLoc(uA, m.power < 85);
      }
    }
    const iv = setInterval(tick, 100);
    body.append(banner,
      h('div', { class: 'dg-row' },
        h('div', {},
          h('div', { class: 'readouts' }, lamps.shift.row, lamps.width.row, lamps.power.row),
          h('div', { style: 'display:flex;gap:10px;margin-top:12px' }, tx1, tx2),
          h('div', { class: 'dg-controls' }, sShift.wrap, sWidth.wrap, sPower.wrap),
          h('div', { class: 'dg-buttons' }, catSeg.wrap, whereSeg.wrap),
          h('div', { class: 'dg-buttons' }, resetBtn)),
        h('div', {}, ind.el, h('div', { style: 'margin-top:10px' },
          h('p', { class: 'small', style: 'margin:0 0 12px' }, 'Indicator: an aircraft on the runway centerline at the threshold.'),
          h('div', { class: 'small', style: 'font-weight:700;margin-bottom:4px' }, 'Event log'), log)))
    );
    addLog('Monitor running, TX 1 on air');
    tick();
    return () => clearInterval(iv);
  };
})();
