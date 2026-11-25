ILS.modules.push({
  id: 'm3',
  title: 'The Localizer',
  summary: 'Course sector geometry, width tailoring, clearance and coverage, antenna arrays, single- vs dual-frequency systems, and the back course.',
  lessons: [
    {
      id: 'geometry',
      title: 'Course geometry and width tailoring',
      minutes: 18,
      html: `
<h2>The course sector</h2>
<p>The <strong>course sector</strong> is the wedge around the course line inside which DDM grows in proportion to angle. Its edges are where DDM reaches <strong>0.155</strong>, which is full-scale deflection. The angle from the course line to that edge is the <strong>half course sector</strong>. The full angle is the <strong>course width</strong>.</p>
<p>Inside the sector a receiver is a linear angle sensor. A pilot at half-scale deflection is halfway to the sector edge, whatever the distance from the antenna.</p>

<h2>Tailoring the width</h2>
<p>An angular sector gets wider in feet with distance. The localizer is therefore <strong>tailored</strong>: its width is set so the sector is a fixed linear width at the runway threshold. The FAA standard is <strong>700 ft</strong> (350 ft each side of centerline), with the angular width normally kept between <strong>3° and 6°</strong>.</p>
<div class="formula">course width (degrees) = 2 · arctan( 350 ft / distance from antenna to threshold )

e.g. 10,000 ft runway + 1,000 ft setback = 11,000 ft  →  2·arctan(350/11000) ≈ 3.65°</div>
<p>Because the antenna sits beyond the stop end, a longer runway puts it farther from the threshold and calls for a narrower angular course.</p>

<h2>Beyond the sector: clearance</h2>
<p>Outside the course sector the needle should stay pegged in the correct direction. There must be no false course where DDM falls back toward zero. ICAO Annex 10 calls for DDM to rise substantially linearly to 0.180, stay at or above <strong>0.180</strong> out to ±10°, and stay at or above <strong>0.155</strong> from ±10° to ±35°. This off-course region is called <strong>clearance</strong>.</p>

<h2>Coverage (FAA standard service volume)</h2>
<ul>
  <li>±10° of the course line out to <strong>18 NM</strong></li>
  <li>±10° to ±35° out to <strong>10 NM</strong></li>
  <li>Vertically, from the lowest altitude the procedure needs up through the approach altitudes. ICAO specifies coverage up to 7° above the horizontal.</li>
</ul>

<div data-diagram="localizerSim"></div>

<div class="callout"><span class="callout-title">Try it</span><p>Set the runway to 5,000 ft. The ideal angle exceeds 6°, so the width is capped and the threshold width ends up under 700 ft. At 14,000 ft it falls below 3° and is held at 3°, which is wider than 700 ft at the threshold.</p></div>
`,
    },
    {
      id: 'antennas',
      title: 'Antenna arrays and dual-frequency systems',
      minutes: 16,
      html: `
<h2>The array</h2>
<p>A modern localizer antenna is a row of identical elements, often log-periodic dipoles, mounted perpendicular to the runway centerline. The distribution unit feeds every element with CSB in phase, making a pattern that peaks on course. It also feeds the SBO with opposite phase on each half of the array, making a pattern with a null on course.</p>
<p>The array is normally sited on the extended centerline about <strong>1,000 ft beyond the stop end</strong>, far enough to clear obstacles and out of the way of aircraft overruns.</p>

<h2>Why bigger arrays?</h2>
<p>More elements across a wider aperture concentrate the radiated energy near the course line. A narrow array (8 elements) illuminates hangars, terminals, and terrain well off the course line. Those objects reflect the signal back into the approach and cause course bends (Module 5). A large array (14, 20, or more elements) puts much less energy toward the sides, which greatly reduces multipath at difficult sites.</p>

<h2>Single- vs. dual-frequency (capture effect)</h2>
<p>A narrow course pattern alone may not give the clearance needed out to ±35°. A <strong>dual-frequency</strong> localizer solves this with two transmitters a few kHz apart, both inside the receiver passband:</p>
<ul>
  <li>a <strong>course</strong> signal: a narrow, high-gain CSB/SBO pattern that sets alignment and width near the centerline, and</li>
  <li>a <strong>clearance</strong> signal: a broad pattern that supplies the correct fly-left/fly-right indication off course.</li>
</ul>
<p>An AM receiver responds mostly to the stronger of two carriers in its passband. This is the <strong>capture effect</strong>. Near the centerline the course signal dominates. Off course the clearance signal takes over. The designer keeps the course signal well above the clearance signal (typically ≥10 dB) inside the course sector.</p>

<h2>Related facilities</h2>
<ul>
  <li><strong>LDA (Localizer-type Directional Aid)</strong>: localizer-quality guidance that is not aligned with the runway.</li>
  <li><strong>SDF (Simplified Directional Facility)</strong>: a fixed course width of 6° or 12°, with no tailoring.</li>
</ul>
`,
    },
    {
      id: 'backcourse',
      title: 'Back course, receivers and flags',
      minutes: 10,
      html: `
<h2>The back course</h2>
<p>A localizer array also radiates behind itself, toward the departure end. That <strong>back course</strong> carries the same 90/150 Hz pattern, but an aircraft approaching from behind sees the tones reversed relative to its own left and right.</p>
<ul>
  <li>With a basic CDI the needle has <strong>reverse sensing</strong> on a back-course approach: the pilot flies <em>away</em> from the needle.</li>
  <li>An HSI set to the <em>front-course</em> heading corrects the sense automatically.</li>
  <li>Back-course approaches have no glide slope. Any glide slope indication there must be ignored.</li>
</ul>
<p>Many modern arrays are designed with little back radiation, and back-course approaches are being retired in favor of RNAV procedures.</p>

<h2>What the receiver checks</h2>
<p>The navigation receiver displays deviation only when the signal is usable. The <strong>flag</strong> (warning) appears when:</p>
<ul>
  <li>the RF level is too low, or the facility is off the air,</li>
  <li>the SDM or the individual tone levels are too low for a reliable measurement, or</li>
  <li>an internal receiver fault is detected.</li>
</ul>
<div class="callout warn"><span class="callout-title">Important</span><p>The receiver cannot detect a course that is radiated in the wrong place with a healthy SDM. A misaligned but strong signal shows no flag. That is why the <em>ground</em> monitors in Module 6 are so important: they are the protection against misleading guidance.</p></div>
`,
    },
  ],
  quiz: [
    { q: 'The edges of the localizer course sector are defined by a DDM of:', options: ['0.0875', '0.155', '0.180', '0.400'], answer: 1, explain: 'The course sector extends to the points where DDM = 0.155, which is full-scale deflection.' },
    { q: 'A runway is 9,000 ft long and the localizer is 1,000 ft beyond the stop end. Roughly what course width gives 700 ft at threshold?', options: ['≈ 2.0°', '≈ 4.0°', '≈ 6.0°', '≈ 7.0°'], answer: 1, explain: '2·arctan(350/10,000) ≈ 4.0°.' },
    { q: 'According to ICAO, between ±10° and ±35° of the course line the localizer DDM must be at least:', options: ['0.155', '0.0875', '0.400', '0.050'], answer: 0, explain: 'At least 0.180 out to ±10°, and at least 0.155 from ±10° to ±35°. There must be no false course in clearance.' },
    { q: 'What is the main benefit of a larger (more elements, wider aperture) localizer array?', options: ['Higher transmitter power', 'Less radiation toward off-course reflectors, reducing course bends', 'A wider course sector', 'Elimination of the back course'], answer: 1, explain: 'A wider aperture concentrates energy near the centerline, so fewer reflectors are illuminated.' },
    { q: 'In a dual-frequency localizer, the "capture effect" means:', options: ['The aircraft captures the course automatically', 'The receiver responds mainly to the stronger of the two carriers in its passband', 'The two signals cancel on centerline', 'The glide slope captures before the localizer'], answer: 1, explain: 'An AM receiver locks onto the stronger carrier: the course signal near centerline, the clearance signal off course.' },
    { q: 'An aircraft flies a back-course approach using a basic CDI (not an HSI). The needle will show:', options: ['Normal sensing', 'Reverse sensing', 'No deflection', 'Glide slope information'], answer: 1, explain: 'Viewed from behind the antenna, the 90/150 Hz sides are swapped relative to the pilot, so a basic CDI reverses.' },
    { q: 'Which fault would the aircraft receiver NOT flag?', options: ['Transmitter off the air', 'Very low SDM', 'Course misaligned 100 ft with normal signal levels', 'Very low RF level'], answer: 2, explain: 'A misaligned course with healthy levels looks valid to the receiver. Only the ground monitor can catch it.' },
  ],
});
