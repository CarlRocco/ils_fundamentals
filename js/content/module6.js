ILS.modules.push({
  id: 'm6',
  title: 'Monitoring, Integrity & Flight Inspection',
  summary: 'What executive monitors measure, alarm limits and response times by category, transmitter changeover, and how ground and flight checks keep the signal certified.',
  lessons: [
    {
      id: 'monitors',
      title: 'Executive monitors and alarm limits',
      minutes: 20,
      html: `
<p>Because the aircraft receiver cannot detect a misplaced course (Module 3), every ILS has an <strong>executive monitor</strong>. It continuously samples the radiated signal and removes it from service when it goes out of tolerance.</p>

<h2>How the signal is sampled</h2>
<ul>
  <li><strong>Integral (near-field) monitoring</strong>: pickups built into the antenna elements or distribution network combine samples to reproduce what is radiated toward the course line and the sector edges.</li>
  <li><strong>Field monitors</strong>: antennas in front of the array, on or near the centerline, that receive the radiated signal directly.</li>
  <li>The monitor computes DDM, SDM, RF level, and identifier presence for each sample and compares them to alarm limits.</li>
</ul>

<h2>Monitored parameters and typical alarm limits</h2>
<div class="table-scroll"><table>
<tr><th>Parameter</th><th>CAT I</th><th>CAT II</th><th>CAT III</th></tr>
<tr><td>Localizer course shift at threshold</td><td>35 ft (10.5 m)</td><td>25 ft (7.5 m)</td><td>20 ft (6 m)</td></tr>
<tr><td>Localizer displacement sensitivity (width)</td><td colspan="3">change of more than 17% from nominal</td></tr>
<tr><td>Localizer time to remove signal</td><td>10 s</td><td>5 s</td><td>2 s</td></tr>
<tr><td>Glide path angle</td><td colspan="3">shift of more than 7.5% of θ</td></tr>
<tr><td>Glide slope displacement sensitivity</td><td colspan="3">change of more than 25% from nominal</td></tr>
<tr><td>Glide slope time to remove signal</td><td>6 s</td><td colspan="2">2 s</td></tr>
<tr><td>RF power (single-frequency)</td><td colspan="3">reduction below 50% of normal (or as needed to keep coverage)</td></tr>
</table></div>
<p class="small">Based on ICAO Annex 10 Vol. I. FAA equipment and maintenance orders (e.g., Order 6750.49 for ILS maintenance) set the operational tolerances and may be tighter.</p>

<h2>Changeover and shutdown</h2>
<p>A dual-equipment facility has a main and a standby transmitter. When an alarm persists for the allowed time, the monitor transfers to the standby. If the standby also alarms, which happens when the fault is in a shared part such as the antenna, cables, or distribution unit, the facility shuts down. A shutdown removes the signal, so aircraft get a flag instead of a misleading course.</p>

<div data-diagram="monitorSim"></div>

<div class="callout"><span class="callout-title">Things to try</span><p>Inject a 40 ft course shift with the fault in TX 1 only: the facility changes over and stays on the air. Repeat with the fault in the antenna/common path: the standby inherits the same fault and the facility shuts down. Then switch to CAT III and notice how little time the monitor allows.</p></div>
`,
    },
    {
      id: 'inspection',
      title: 'Ground checks and flight inspection',
      minutes: 15,
      html: `
<h2>Ground maintenance</h2>
<p>Technicians run scheduled <strong>periodic maintenance</strong> to keep parameters near their reference values, well inside the monitor alarm limits: transmitter power, modulation balance and depth, phasing, monitor calibration, and portable or fixed field measurements. Results are compared with the <strong>reference data</strong> recorded when the facility was commissioned.</p>

<h2>Flight inspection</h2>
<p>Ground measurements cannot fully reproduce the signal in space. FAA Flight Inspection Services uses specially equipped aircraft, with precise positioning and calibrated receivers, to measure the ILS where pilots actually fly it. The <strong>U.S. Standard Flight Inspection Manual</strong> (FAA Order 8200.1) defines the checks, including:</p>
<ul>
  <li><strong>Alignment</strong>: course and path position relative to the runway and designed angle</li>
  <li><strong>Displacement sensitivity / width</strong>, and path angle and symmetry</li>
  <li><strong>Structure</strong>: bends and roughness against zone tolerances</li>
  <li><strong>Clearance</strong>: no false courses throughout the sector</li>
  <li><strong>Coverage</strong>: usable signal throughout the service volume</li>
  <li><strong>Monitor reference</strong>: flying the signal with the monitor deliberately offset to its alarm limits, to confirm the limits match the signal in space</li>
</ul>
<p>Inspections happen at <strong>commissioning</strong>, at <strong>periodic intervals</strong>, after significant <strong>maintenance or modification</strong>, and in <strong>special</strong> circumstances such as accident investigation or reports of poor performance.</p>

<h2>Facility status</h2>
<p>The result is a facility status, such as <em>unrestricted</em>, <em>restricted</em> (usable with published limitations, e.g., "GS unusable below 200 ft"), or <em>unusable</em>. Restrictions reach pilots through NOTAMs and the published procedure.</p>
`,
    },
    {
      id: 'synthesis',
      title: 'Putting it all together',
      minutes: 10,
      html: `
<p>Here is how the ideas in this course connect, following one approach from the ground up:</p>
<div class="table-scroll"><table>
<tr><th>Layer</th><th>What makes it work</th><th>What can go wrong</th><th>What protects it</th></tr>
<tr><td>Signal generation</td><td>90/150 Hz tones, CSB/SBO with correct amplitude and phase</td><td>Modulation imbalance, phase errors</td><td>Monitor DDM/SDM checks, periodic maintenance</td></tr>
<tr><td>Pattern forming</td><td>Localizer array, glide slope image antennas</td><td>Element failure, cable or phasing faults, ground plane changes</td><td>Integral and field monitors, flight inspection</td></tr>
<tr><td>Propagation</td><td>A clear path to the aircraft</td><td>Multipath from buildings, aircraft, terrain; interference</td><td>Siting criteria, critical areas, spectrum management</td></tr>
<tr><td>Reception</td><td>Calibrated airborne receiver</td><td>Low signal, low SDM, receiver faults</td><td>Receiver flag logic</td></tr>
<tr><td>Operation</td><td>Procedure design, intercept from below</td><td>False glide paths, back-course sense errors</td><td>Procedure criteria, pilot cross-checks</td></tr>
</table></div>

<h2>A troubleshooting mindset</h2>
<ol>
  <li><strong>Is it the facility or the environment?</strong> Compare monitor readings, field measurements, and reference data. An unchanged monitor with pilot complaints suggests propagation or interference.</li>
  <li><strong>Which subsystem?</strong> Use dual equipment: a fault that follows the transmitter is in that transmitter. One that persists on both is in the common path.</li>
  <li><strong>What does the geometry say?</strong> Width problems point to SBO amplitude or phase. Alignment problems point to balance between the array halves or to the monitor reference. Structure problems point to reflectors.</li>
</ol>

<div class="callout key"><span class="callout-title">You're ready for the final exam</span><p>The exam draws questions from all six modules. Use the course outline to revisit any interactive diagram before you start.</p></div>
`,
    },
  ],
  quiz: [
    { q: 'Why does every ILS need a ground-based executive monitor?', options: ['To identify the facility in Morse code', 'Because the airborne receiver cannot detect a misplaced but otherwise healthy course', 'To control the approach lights', 'To measure aircraft altitude'], answer: 1, explain: 'A misaligned signal with normal levels looks valid in the air. Only the ground monitor can catch it and shut it down.' },
    { q: 'What is the approximate localizer course-shift alarm limit at threshold for a CAT I facility?', options: ['10 ft', '20 ft', '35 ft', '100 ft'], answer: 2, explain: 'About 35 ft (10.5 m) for CAT I, 25 ft for CAT II, and 20 ft for CAT III.' },
    { q: 'For a CAT III localizer, how long may an out-of-tolerance signal radiate before it must be removed?', options: ['2 s', '5 s', '10 s', '30 s'], answer: 0, explain: 'CAT III: 2 s. CAT II: 5 s. CAT I: 10 s.' },
    { q: 'A glide path angle alarm is typically set at a shift of:', options: ['0.5° regardless of angle', '7.5% of θ', '25% of θ', '17% of θ'], answer: 1, explain: 'A path angle change of more than 7.5% of θ (≈0.23° at 3°). The 25% figure is the glide slope sensitivity limit.' },
    { q: 'A course shift alarm occurs on TX 1, the facility changes over to TX 2, and the alarm continues. The most likely fault location is:', options: ['TX 1 only', 'TX 2 only', 'A common element such as the antenna or distribution unit', 'The aircraft receiver'], answer: 2, explain: 'A fault that persists on both transmitters must be in the shared path, so the facility shuts down.' },
    { q: 'During flight inspection, a "monitor reference" check confirms that:', options: ['The Morse ident is correct', 'The monitor alarm points match the actual signal in space at the tolerance limits', 'The approach lights are aligned', 'The DME is paired correctly'], answer: 1, explain: 'The facility is offset to its alarm limits and flown, so the monitor thresholds correspond to real signal-in-space changes.' },
    { q: 'A width (displacement sensitivity) problem on a localizer most likely points to:', options: ['SBO amplitude or SBO/CSB phase', 'The Morse identifier keyer', 'The marker beacons', 'The 1,020 Hz tone level'], answer: 0, explain: 'Course width is set by the SBO-to-CSB ratio and phase (Module 2).' },
  ],
});
