ILS.modules.push({
  id: 'm2',
  title: 'Signals: Modulation, DDM & SDM',
  summary: 'The 90/150 Hz tone comparison behind every ILS indication, how DDM and SDM are defined, and how CSB and SBO signals combine in space.',
  lessons: [
    {
      id: 'am',
      title: 'Amplitude modulation and the two tones',
      minutes: 12,
      html: `
<p>Both the localizer and glide slope are <strong>amplitude-modulated</strong> (AM) transmitters. Each carries two navigation tones on the same carrier:</p>
<ul>
  <li>a <span class="tone90">90 Hz</span> tone, and</li>
  <li>a <span class="tone150">150 Hz</span> tone.</li>
</ul>
<p>The two are harmonics of 30 Hz (90 = 3 × 30, 150 = 5 × 30) and are phase-locked to each other. The combined waveform therefore repeats every 1/30 s.</p>

<h2>Modulation depth</h2>
<p>The <strong>depth of modulation</strong> <em>m</em> of each tone is how strongly that tone varies the carrier's amplitude, expressed in percent. For one tone:</p>
<div class="formula">e(t) = E<sub>c</sub> · [ 1 + m·sin(2π·f<sub>m</sub>·t) ]</div>
<p>In the frequency domain, that tone appears as two <strong>sidebands</strong>, at f<sub>0</sub> ± f<sub>m</sub>, each with amplitude m/2 relative to the carrier. An ILS signal therefore has a carrier and four sidebands: ±90 Hz and ±150 Hz.</p>

<h2>Nominal depths</h2>
<div class="table-scroll"><table>
<tr><th></th><th>Each tone, on course/path</th><th>Sum (SDM)</th></tr>
<tr><td>Localizer</td><td>20%</td><td>40%</td></tr>
<tr><td>Glide slope</td><td>40%</td><td>80%</td></tr>
</table></div>
<p>On the course line or glide path the two tones are equal. Off course, one tone grows deeper and the other shallower. Which one grows tells the receiver which side of the course it is on.</p>
`,
    },
    {
      id: 'ddm',
      title: 'DDM, SDM and needle deflection',
      minutes: 15,
      html: `
<h2>Difference in depth of modulation (DDM)</h2>
<p>The receiver measures the depth of each tone and subtracts:</p>
<div class="formula">DDM = ( m<sub>larger</sub> − m<sub>smaller</sub> ) / 100

e.g.  m90 = 27.75 %,  m150 = 12.25 %   →   DDM = 0.155 (90 Hz predominant)</div>
<p>DDM is a dimensionless number between 0 (equal tones) and 0.4 for a localizer at 20%+20% (one tone at 40%, the other at 0). A <em>sense</em> is attached: which tone predominates.</p>

<h2>Sum of depths (SDM)</h2>
<div class="formula">SDM = ( m90 + m150 )  [percent]</div>
<p>SDM stays close to its nominal value everywhere in coverage. A receiver uses it as a validity check: if the SDM (or the signal level) drops too far, the warning <strong>flag</strong> appears.</p>

<h2>From DDM to the needle</h2>
<p>The deviation indicator is calibrated so that a standard DDM produces a standard current. Full scale (5 dots on a typical CDI) is 150 µA.</p>
<div class="table-scroll"><table>
<tr><th></th><th>DDM at full scale (150 µA)</th><th>Sensitivity</th></tr>
<tr><td>Localizer</td><td>0.155</td><td>≈ 968 µA per unit DDM</td></tr>
<tr><td>Glide slope</td><td>0.175</td><td>≈ 857 µA per unit DDM</td></tr>
</table></div>
<p>Sense convention for an aircraft on the front course:</p>
<ul>
  <li>Localizer: <span class="tone90">90 Hz</span> predominates to the <strong>left</strong> of course, so the needle deflects right ("fly right"). <span class="tone150">150 Hz</span> predominates to the right.</li>
  <li>Glide slope: <span class="tone90">90 Hz</span> predominates <strong>above</strong> the path (fly down). <span class="tone150">150 Hz</span> predominates below (fly up).</li>
</ul>

<div data-diagram="modulationLab"></div>

<div class="callout key"><span class="callout-title">Why a ratio?</span><p>DDM compares two tones on the same carrier, so fading, range, and receiver gain cancel out. A weak signal gives the same needle position as a strong one, as long as there is enough signal to measure. That robustness is the main reason the ILS has lasted so long.</p></div>
`,
    },
    {
      id: 'space',
      title: 'Space modulation: CSB and SBO',
      minutes: 18,
      html: `
<p>If the transmitter simply set the two tone depths, every point in space would get the same DDM. Instead, the ILS uses <strong>space modulation</strong>: the DDM is created by how two different signals add together at each point in space.</p>

<h2>The two signals</h2>
<ul>
  <li><strong>CSB (carrier plus sidebands)</strong>: the carrier, modulated equally by 90 Hz and 150 Hz (20% each for a localizer). It is radiated in a broad pattern that peaks on the course line.</li>
  <li><strong>SBO (sidebands only)</strong>: no carrier, only 90 Hz and 150 Hz sidebands, with the 150 Hz sidebands in <em>opposite phase</em> to the 90 Hz sidebands. It is radiated in a pattern with a <strong>null on the course line</strong> that reverses RF phase from one side to the other.</li>
</ul>

<h2>Addition in space</h2>
<p>On the course line the SBO is zero, so only the CSB arrives: equal tones, DDM = 0. To one side, the SBO adds <em>in phase</em> with the CSB's 90 Hz sidebands and <em>against</em> its 150 Hz sidebands: 90 Hz grows and 150 Hz shrinks. On the other side the SBO's RF phase is reversed, so the opposite happens.</p>
<div class="formula">m90(θ)  ≈ 0.20 · [1 + r(θ)·cos ψ]
m150(θ) ≈ 0.20 · [1 − r(θ)·cos ψ]
DDM(θ)  ≈ 0.40 · r(θ)·cos ψ        where r = SBO / CSB field ratio,
                                     ψ = RF phase between SBO and CSB</div>
<p>This leads to two practical rules every ILS technician uses:</p>
<ul>
  <li><strong>More SBO means a narrower course.</strong> Raising SBO power increases DDM per degree (displacement sensitivity) and narrows the course width.</li>
  <li><strong>SBO/CSB phase must be correct.</strong> A phase error ψ multiplies the useful SBO by cos ψ. The course widens, and at 90° the guidance disappears. The "quadrature" component also distorts the signal.</li>
</ul>

<div data-diagram="csbSbo"></div>

<div class="callout"><span class="callout-title">Where this goes next</span><p>The localizer forms its CSB and SBO patterns with a horizontal array of antennas (Module 3). The glide slope forms them vertically, using reflection from the ground (Module 4).</p></div>
`,
    },
  ],
  quiz: [
    { q: 'A localizer receiver measures m90 = 25% and m150 = 15%. What is the DDM?', options: ['0.40', '0.10, 90 Hz predominant', '0.10, 150 Hz predominant', '0.025'], answer: 1, explain: 'DDM = (25 − 15) / 100 = 0.10, with 90 Hz predominant.' },
    { q: 'What is the nominal SDM of a glide slope signal?', options: ['80%', '20%', '40%', '0.175'], answer: 0, explain: 'Glide slope tones are 40% each, so the SDM is 80%. The localizer is 20% + 20% = 40%.' },
    { q: 'Full-scale localizer deflection (150 µA) corresponds to a DDM of:', options: ['0.0875', '0.175', '0.155', '0.400'], answer: 2, explain: 'Localizer: 0.155 DDM = 150 µA. Glide slope: 0.175 DDM = 150 µA (0.0875 = half scale).' },
    { q: 'An aircraft on the front course is to the LEFT of the localizer course. Which tone predominates and what does the needle show?', options: ['150 Hz, fly left', '90 Hz, fly right', '90 Hz, fly left', '150 Hz, fly right'], answer: 1, explain: '90 Hz predominates on the left. The needle points toward the course, so it deflects right: fly right.' },
    { q: 'What makes the SBO signal different from the CSB signal?', options: ['It has a stronger carrier', 'It carries only sidebands, with the 90 and 150 Hz sidebands in antiphase, and has a null on course', 'It is transmitted on the glide slope frequency', 'It carries the Morse identifier'], answer: 1, explain: 'SBO = sidebands only. Its pattern has a centerline null and reverses phase across it, which creates DDM in space.' },
    { q: 'If SBO power is increased while CSB stays the same, the localizer course becomes:', options: ['Wider', 'Narrower', 'Shifted left', 'Unchanged'], answer: 1, explain: 'More SBO means more DDM per degree (higher displacement sensitivity), so 0.155 DDM is reached at a smaller angle: a narrower course.' },
    { q: 'Why is a weak ILS signal still able to give an accurate needle position?', options: ['The receiver uses automatic gain to fix amplitude', 'Deviation comes from a ratio of two tones on the same carrier, so signal level cancels', 'The transmitter increases power with range', 'It cannot; weak signals always bias the needle'], answer: 1, explain: 'DDM is a difference of modulation depths, which is independent of absolute signal strength as long as the signal is usable.' },
  ],
});
