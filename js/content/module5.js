ILS.modules.push({
  id: 'm5',
  title: 'Siting, Multipath & Critical Areas',
  summary: 'How reflections bend the course and path, the course structure tolerances, why critical areas are protected, and how RF interference affects the ILS.',
  lessons: [
    {
      id: 'multipath',
      title: 'Multipath and course structure',
      minutes: 20,
      html: `
<p>The receiver assumes it is getting one signal straight from the antenna. In practice, buildings, hangars, terrain, fences, and aircraft also reflect the signal. The reflection arrives slightly later and adds to the direct signal. This is <strong>multipath</strong>.</p>

<h2>Why reflections bend the course</h2>
<p>A reflector to the side of the course is illuminated by the part of the pattern that carries a <em>large</em> DDM: it is off course, so it "sees" strong 90 Hz or 150 Hz. It re-radiates that signal into the approach path. An aircraft on the true centerline then receives:</p>
<div class="formula">DDM_received ≈ ρ · cos δ · DDM_reflector / (1 + ρ · cos δ)
ρ = reflected/direct amplitude,   δ = 2π · (path difference) / λ</div>
<p>As the aircraft moves, the path difference changes, δ rotates, and the needle oscillates. How fast it oscillates matters:</p>
<ul>
  <li><strong>Scalloping</strong>: rapid oscillation that the receiver, autopilot, and airframe filter out. Annoying, but usually harmless.</li>
  <li><strong>Bends</strong>: slow excursions the aircraft follows. These are what flight inspection measures against tolerance.</li>
</ul>

<h2>Course structure tolerances</h2>
<p>Structure is specified by zone along the approach. For a CAT I localizer (approximate, 95% probability):</p>
<ul>
  <li>Edge of coverage to <strong>Point A</strong> (4 NM from threshold): within <strong>±30 µA</strong></li>
  <li>Point A to <strong>Point B</strong> (3,500 ft from threshold): tapering linearly to <strong>±15 µA</strong></li>
  <li>Point B to <strong>Point C</strong> (where the path is 100 ft above the threshold): <strong>±15 µA</strong></li>
</ul>
<p>CAT II and III add tighter limits and extend them past Point C to the runway (Points D and E).</p>

<div data-diagram="multipathSim"></div>

<div class="callout"><span class="callout-title">Things to try</span><p>Put the hangar close to the course near the threshold, then switch from the 8-element to the 20+ element array. The narrower array barely illuminates the hangar. Then drag the reflector far to the side and notice that the bends slow down and stretch out as the geometry changes.</p></div>
`,
    },
    {
      id: 'critical',
      title: 'Critical and sensitive areas',
      minutes: 14,
      html: `
<p>The worst reflectors are not buildings, which are fixed and accounted for when the facility is commissioned. They are <strong>moving objects</strong> near the antennas: taxiing aircraft and vehicles. A large aircraft tail in front of a localizer array or a glide slope mast can cause bends far larger than the structure tolerance, and they come and go without warning.</p>

<h2>Critical areas</h2>
<p>An <strong>ILS critical area</strong> is a defined area around the localizer and glide slope antennas where vehicles and aircraft are kept out during certain operations. Its size depends on the antenna type, the category of operation, and the aircraft sizes involved. FAA siting criteria are in Order 6750.16.</p>
<ul>
  <li><strong>Localizer critical area</strong>: between the array and the stop end of the runway, extending along and to both sides of the centerline.</li>
  <li><strong>Glide slope critical area</strong>: the ground plane in front of the mast, toward the approach.</li>
</ul>

<h2>When are they protected?</h2>
<p>In the U.S., ATC protects the critical areas when the weather is below <strong>800 ft ceiling or 2 SM visibility</strong> and an arriving aircraft is inside the final approach fix. Taxiing aircraft and vehicles hold at the <strong>ILS hold line</strong> instead of the normal runway hold line. In better weather the areas are not protected, so brief excursions can happen. Pilots flying coupled approaches in good weather should be alert to them.</p>
<p class="small">Summarized from AIM 1-1-9. The exact conditions, such as aircraft that have just landed or departed, are in the AIM and FAA Order JO 7110.65.</p>

<div data-diagram="criticalAreaMap"></div>

<h2>Sensitive areas (ICAO)</h2>
<p>ICAO also defines a larger <strong>sensitive area</strong> outside the critical area, where large aircraft can still cause unacceptable interference during CAT II/III operations. The FAA handles this through operational protection procedures and taxiway or hold-line design.</p>
`,
    },
    {
      id: 'interference',
      title: 'RF interference and frequency protection',
      minutes: 10,
      html: `
<h2>Sources of interference</h2>
<ul>
  <li><strong>FM broadcast stations (88–108 MHz)</strong>: right below the localizer band. Strong nearby FM transmitters can cause intermodulation products or desensitize airborne receivers. ICAO Annex 10 sets airborne immunity standards, and spectrum managers analyze FM compatibility before assigning frequencies.</li>
  <li><strong>Co-channel and adjacent-channel ILS</strong>: other localizers on the same or neighboring channels. Frequency assignments use separation distances to protect each facility's service volume.</li>
  <li><strong>Unintentional radiators</strong>: faulty electrical equipment, LED drivers, grow lights, and consumer electronics can emit broadband noise across the band.</li>
  <li><strong>Construction and new structures</strong>: cranes, buildings, and wind turbines can create new multipath. Obstruction evaluation (FAA Form 7460-1 / OE/AAA) includes NAVAID impact studies.</li>
</ul>

<h2>Recognizing interference</h2>
<p>Pilot reports of needle "wiggles," flags, or unexplained course shifts; monitor alarms that line up with external events; and flight inspection findings are all clues. Spectrum engineering and flight inspection work together to find the source.</p>

<div class="callout key"><span class="callout-title">Remember</span><p>Many ILS problems are not in the equipment shelter. They are in the environment the signal passes through. A good ILS engineer thinks about the whole propagation path: antenna, ground plane, nearby structures, and the spectrum.</p></div>
`,
    },
  ],
  quiz: [
    { q: 'A reflector well off the localizer course disturbs the on-course signal mainly because:', options: ['It absorbs the 90 Hz tone', 'It is illuminated by high-DDM signal and re-radiates it into the approach', 'It changes the carrier frequency', 'It blocks the glide slope'], answer: 1, explain: 'Off-course reflectors see large DDM (strong 90 or 150 Hz) and add a delayed copy of it to the on-course signal.' },
    { q: 'Which multipath effect is usually filtered out by the receiver and airframe?', options: ['Slow bends', 'Rapid scalloping', 'A steady course shift', 'False courses'], answer: 1, explain: 'Rapid scalloping averages out. Slow bends are followed by the aircraft and must meet structure tolerances.' },
    { q: 'For a CAT I localizer, approximately what structure tolerance applies between Point B and Point C?', options: ['±5 µA', '±15 µA', '±30 µA', '±75 µA'], answer: 1, explain: '±30 µA out to Point A, tapering to ±15 µA at Point B, then ±15 µA to Point C.' },
    { q: 'In the U.S., ILS critical areas are protected by ATC when:', options: ['Always', 'Only at night', 'The ceiling is below 800 ft or visibility below 2 SM and an arrival is inside the FAF', 'Only for CAT III operations'], answer: 2, explain: 'Per the AIM, protection applies below 800 ft / 2 SM when an arriving aircraft is inside the final approach fix.' },
    { q: 'Why does a larger localizer array help at a site with many hangars?', options: ['It transmits more power', 'Its narrower pattern illuminates off-course reflectors less', 'It moves the course sector', 'It removes the need for critical areas'], answer: 1, explain: 'A wider aperture puts less energy toward the sides, so fewer reflections reach the approach.' },
    { q: 'Which frequency band is a well-known source of interference to localizer receivers?', options: ['FM broadcast, 88–108 MHz', 'AM broadcast, 530–1700 kHz', 'Marine VHF, 156 MHz', 'L-band GPS'], answer: 0, explain: 'FM broadcast is right below 108 MHz. Strong stations can cause intermodulation or desensitize receivers.' },
  ],
});
