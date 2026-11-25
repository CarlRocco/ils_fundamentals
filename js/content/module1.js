ILS.modules.push({
  id: 'm1',
  title: 'Introduction to the ILS',
  summary: 'What a precision approach needs, the parts of an ILS, their frequency bands, and how approach categories relate to the ground facility.',
  lessons: [
    {
      id: 'purpose',
      title: 'What an ILS does',
      minutes: 12,
      html: `
<p>The Instrument Landing System (ILS) is a ground-based precision approach aid. It gives an arriving aircraft <strong>lateral guidance</strong> (left/right of the runway centerline) and <strong>vertical guidance</strong> (above/below a descent path), so a pilot or autopilot can fly a straight, stabilized line in space down to a decision height, or with suitable equipment all the way to touchdown and rollout.</p>
<p>The ILS has been standardized internationally since the late 1940s. Despite satellite-based approaches (GPS with WAAS/LPV, GBAS), it remains the backbone of low-visibility operations: CAT II and CAT III operations at most airports still depend on it.</p>

<h2>Guidance formed in space</h2>
<p>An ILS does not "tell" the aircraft where it is. Each transmitter radiates a carefully shaped pattern, and the aircraft receiver compares two audio tones to work out which side of the course it is on and by how much. The comparison is a <em>ratio</em>, so the indication does not depend on signal strength. Modules 2–4 cover how that works.</p>

<div data-diagram="approachOverview"></div>

<h2>The major subsystems</h2>
<ul>
  <li><strong>Localizer (LOC)</strong>: lateral guidance, VHF, antenna array beyond the far end of the runway.</li>
  <li><strong>Glide slope (GS)</strong>, also called glide path: vertical guidance, UHF, antenna mast beside the touchdown zone.</li>
  <li><strong>Range information</strong>: marker beacons (75 MHz) and/or DME, so the pilot knows where along the approach they are.</li>
  <li><strong>Visual aids</strong>: approach lighting, touchdown zone and centerline lights, and runway markings. These are needed to transition to a visual landing.</li>
</ul>

<div class="callout key"><span class="callout-title">Key idea</span><p>From the engineer's point of view, the ILS is a <em>signal-in-space</em> product. Every maintenance task, from antenna phasing to monitor calibration, exists to keep the radiated course and path where the flight procedure says they are.</p></div>
`,
    },
    {
      id: 'components',
      title: 'Components, frequencies & identification',
      minutes: 15,
      html: `
<h2>Frequency bands</h2>
<div class="table-scroll"><table>
<tr><th>Component</th><th>Band</th><th>Notes</th></tr>
<tr><td>Localizer</td><td>108.10–111.95 MHz (VHF)</td><td>Odd tenths only (108.10, 108.15, 108.30, 108.35 …), 40 channels. Even tenths in this band belong to VORs.</td></tr>
<tr><td>Glide slope</td><td>329.15–335.00 MHz (UHF)</td><td>40 channels, each <em>paired</em> with a localizer frequency. The pilot tunes the localizer and the receiver selects the glide slope automatically.</td></tr>
<tr><td>Marker beacons</td><td>75 MHz</td><td>Fan or "bone" shaped vertical beams, each keyed with a distinct tone and pattern.</td></tr>
<tr><td>DME</td><td>960–1215 MHz (UHF)</td><td>Paired with the localizer channel and often co-located with the glide slope.</td></tr>
</table></div>

<h2>Identification</h2>
<p>The localizer transmits a Morse code identifier on a <strong>1,020 Hz</strong> tone: a three-letter identifier preceded by "I" (for example, <span class="mono">I-ABC</span>). The glide slope has no identifier of its own. Its pairing with the localizer identifies it.</p>

<h2>Marker beacons</h2>
<div class="table-scroll"><table>
<tr><th>Marker</th><th>Typical location</th><th>Audio</th><th>Light</th></tr>
<tr><td>Outer (OM)</td><td>4–7 NM from threshold</td><td>400 Hz, continuous dashes</td><td>Blue</td></tr>
<tr><td>Middle (MM)</td><td>≈3,500 ft from threshold</td><td>1,300 Hz, alternating dots and dashes</td><td>Amber</td></tr>
<tr><td>Inner (IM)</td><td>Between MM and threshold (CAT II)</td><td>3,000 Hz, continuous dots</td><td>White</td></tr>
</table></div>
<p>In the U.S. many markers have been decommissioned. DME, RNAV fixes, or a compass locator now define the same points.</p>

<div data-diagram="markerBeacons"></div>

<div class="callout"><span class="callout-title">Why pair frequencies?</span><p>Pairing removes a pilot tuning error, the case where the localizer and glide slope come from different runways. It also lets spectrum managers assign the localizer, glide slope, and DME as one channel.</p></div>
`,
    },
    {
      id: 'categories',
      title: 'Approach categories & facility performance',
      minutes: 12,
      html: `
<p>Two related but distinct ideas are often both called "category":</p>
<ul>
  <li><strong>Operational category</strong>: the minimums an operator is authorized to fly (decision height and runway visual range).</li>
  <li><strong>Facility performance category</strong>: how accurate, stable, and well monitored the ground equipment is. An approach can only be flown to a category that the facility, the aircraft, the crew, and the airport lighting all support.</li>
</ul>

<h2>Typical operational minimums (U.S.)</h2>
<div class="table-scroll"><table>
<tr><th>Category</th><th>Decision height</th><th>Runway visual range</th></tr>
<tr><td>CAT I</td><td>Not lower than 200 ft</td><td>Not less than 1,800 ft (or ½ SM visibility); 2,400 ft without touchdown zone and centerline lights</td></tr>
<tr><td>CAT II</td><td>Lower than 200 ft, not lower than 100 ft</td><td>Not less than 1,200 ft (1,000 ft in some cases)</td></tr>
<tr><td>CAT IIIa</td><td>Lower than 100 ft or no DH</td><td>Not less than 700 ft</td></tr>
<tr><td>CAT IIIb</td><td>Lower than 50 ft or no DH</td><td>Less than 700 ft, down to the value authorized for the operator</td></tr>
</table></div>
<p class="small">Summarized; see the AIM and FAA Order 8400.13 / AC 120-28 for the governing definitions.</p>

<h2>What changes on the ground for CAT II/III?</h2>
<ul>
  <li><strong>Tighter alignment and structure tolerances.</strong> The course and path must be straighter, especially close to the runway (Module 5).</li>
  <li><strong>Faster, tighter monitors.</strong> Alarm limits are smaller and the time allowed to remove a bad signal is shorter (Module 6).</li>
  <li><strong>Redundancy and continuity.</strong> Dual transmitters, standby power, and reliability targets so the signal does not vanish during the last seconds of an autoland.</li>
  <li><strong>Critical area protection.</strong> Aircraft and vehicles are kept away from the antennas.</li>
</ul>

<div class="callout warn"><span class="callout-title">Integrity vs. continuity</span><p><strong>Integrity</strong> is the assurance that the facility will not radiate misleading guidance without warning. <strong>Continuity of service</strong> is the probability that it will not fail during an approach. Monitors protect integrity: they shut a bad signal down. That shutdown costs continuity, which is why CAT III facilities add redundancy.</p></div>
`,
    },
  ],
  quiz: [
    { q: 'Which ILS component provides lateral (left/right) guidance?', options: ['Glide slope', 'Localizer', 'Outer marker', 'DME'], answer: 1, explain: 'The localizer, a VHF array beyond the stop end of the runway, forms the lateral course.' },
    { q: 'Localizer frequencies are assigned in which band?', options: ['75 MHz', '108.10–111.95 MHz, odd tenths', '108.00–117.95 MHz, even tenths', '329.15–335.00 MHz'], answer: 1, explain: 'Localizers use odd-tenth channels between 108.10 and 111.95 MHz. Even tenths in that range go to VORs.' },
    { q: 'How does a pilot tune the glide slope?', options: ['By dialing the UHF frequency separately', 'Automatically, because it is frequency-paired with the localizer', 'Through the DME channel selector', 'The glide slope is not tuned; it is always on 332.0 MHz'], answer: 1, explain: 'Each glide slope channel is paired with one localizer channel, so tuning the localizer selects it.' },
    { q: 'A 400 Hz tone keyed as continuous dashes, with a blue light, identifies the:', options: ['Inner marker', 'Middle marker', 'Outer marker', 'Localizer identifier'], answer: 2, explain: 'Outer marker: 400 Hz dashes, blue light. Middle: 1,300 Hz dot-dash, amber. Inner: 3,000 Hz dots, white.' },
    { q: 'The localizer identifier is transmitted as:', options: ['Voice on the glide slope carrier', 'Morse code on a 1,020 Hz tone, prefixed with "I"', 'A 3,000 Hz continuous tone', 'Morse code on 400 Hz'], answer: 1, explain: 'A 1,020 Hz Morse identifier, a three-letter ID preceded by "I".' },
    { q: 'A facility monitor that shuts down an out-of-tolerance signal primarily protects:', options: ['Continuity of service', 'Integrity', 'Coverage', 'Frequency stability'], answer: 1, explain: 'Monitors make sure misleading guidance is removed: integrity. The shutdown reduces continuity, which is why redundancy is added for CAT III.' },
    { q: 'Which is NOT typically a ground-facility change needed for CAT II/III operation?', options: ['Tighter monitor limits and shorter shutdown times', 'Better course structure near the runway', 'A higher localizer carrier frequency', 'Redundant transmitters and protected critical areas'], answer: 2, explain: 'The frequency band does not change with category. Accuracy, structure, monitoring, and redundancy do.' },
  ],
});
