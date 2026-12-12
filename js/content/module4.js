ILS.modules.push({
  id: 'm4',
  title: 'The Glide Slope',
  summary: 'Glide path geometry and sensitivity, how image antennas use the ground to form the path, the main antenna types, and why false paths exist.',
  lessons: [
    {
      id: 'geometry',
      title: 'Glide path geometry and sensitivity',
      minutes: 15,
      html: `
<h2>Placement</h2>
<p>The glide slope antenna mast is beside the runway, typically <strong>750–1,250 ft past the threshold</strong> and <strong>400–600 ft from the centerline</strong>. The glide path is a cone-shaped surface whose apex is near the base of the mast. Along the localizer course it appears as a straight descending line, usually at <strong>3°</strong>.</p>

<h2>Threshold crossing height</h2>
<p>Extending the glide path back to the threshold gives the <strong>threshold crossing height (TCH)</strong>, typically about 50 ft. To a first approximation:</p>
<div class="formula">TCH ≈ (GS distance past threshold) · tan θ          e.g. 1,000 ft · tan 3° ≈ 52 ft
height above threshold ≈ TCH + d · 6,076 · tan θ   (d in NM; ≈ 318 ft per NM at 3°)
rate of descent ≈ groundspeed (kt) · 101.3 · tan θ  (≈ 5.3 × groundspeed at 3°)</div>

<h2>Displacement sensitivity</h2>
<p>The glide slope is much more sensitive than the localizer. The standard is defined relative to the path angle θ:</p>
<ul>
  <li>DDM = <strong>0.0875</strong> (half scale, 75 µA) at <strong>0.12θ</strong> above and below the path (±0.36° for a 3° path).</li>
  <li>Full scale (0.175 DDM, 150 µA) is reached at about <strong>±0.24θ</strong>, roughly ±0.7°. This gives the familiar "1.4° wide" glide slope sector.</li>
</ul>

<h2>Coverage</h2>
<p>The glide slope is required out to <strong>10 NM</strong>, within ±8° of the localizer course, and between <strong>0.45θ and 1.75θ</strong> in elevation (about 1.35° to 5.25° for a 3° path). Signals outside this volume are not protected and may be misleading.</p>

<div data-diagram="gsCalculator"></div>
`,
    },
    {
      id: 'image',
      title: 'Image theory and antenna types',
      minutes: 20,
      html: `
<p>A localizer forms its pattern with many antennas side by side. A glide slope cannot stack dozens of antennas vertically. Instead it uses the <strong>ground in front of the mast as part of the antenna</strong>.</p>

<h2>The image antenna</h2>
<p>Glide slopes are horizontally polarized. Over flat, conductive ground, the reflected wave reaches the aircraft as if it came from an <em>image</em> antenna the same distance below ground, with reversed phase. The direct and reflected waves add or cancel depending on the elevation angle θ:</p>
<div class="formula">E(θ) ∝ sin( 2π · h · sin θ / λ )         h = antenna height above ground</div>
<p>One antenna therefore produces a lobed vertical pattern. Its nulls occur where 2h·sinθ is a whole number of wavelengths, and they get closer together as the antenna is raised.</p>

<h2>Null-reference glide slope</h2>
<p>The simplest design puts the SBO on an upper antenna at height <strong>H</strong>, chosen so its <em>first null</em> falls at the path angle, and the CSB on a lower antenna at <strong>H/2</strong>, whose first <em>maximum</em> falls at the path angle.</p>
<div class="formula">H = λ / (2 · sin θ)      e.g. 332 MHz (λ ≈ 0.90 m), θ = 3°  →  H ≈ 8.6 m (28 ft),  H/2 ≈ 14 ft</div>
<p>Above the path the SBO has one phase, and below it the SBO has the opposite phase. That gives fly-down above and fly-up below, which is the same space-modulation principle as the localizer, turned vertical.</p>

<div data-diagram="gsPatterns"></div>

<h2>Three common types</h2>
<div class="table-scroll"><table>
<tr><th>Type</th><th>Antennas</th><th>Strengths</th><th>Limitations</th></tr>
<tr><td>Null-reference</td><td>2 (CSB lower, SBO upper)</td><td>Simple, low cost</td><td>Strong low-angle radiation, so it needs a long, flat, clear ground plane</td></tr>
<tr><td>Sideband-reference</td><td>2 (CSB and SBO lower, SBO upper)</td><td>Less low-angle energy than null-reference</td><td>Still needs good terrain; more complex phasing</td></tr>
<tr><td>Capture-effect (M-array)</td><td>3, dual-frequency</td><td>Very little energy at low angles; works with poor or sloping terrain</td><td>Most complex and costly; sensitive to phasing</td></tr>
</table></div>

<div class="callout warn"><span class="callout-title">Terrain matters</span><p>The ground plane in front of the antenna is part of the radiating system. Grading, snow cover, standing water, vegetation, or construction can move the path angle or degrade its structure. This is why glide slope performance can be seasonal and why the area is protected.</p></div>
`,
    },
    {
      id: 'false',
      title: 'False glide paths and safe intercepts',
      minutes: 12,
      html: `
<p>The lobed patterns in the previous lesson repeat with elevation angle. The SBO pattern passes through zero again at higher angles, so DDM can return to zero there: a <strong>false glide path</strong>.</p>
<p>In the ideal null-reference model:</p>
<ul>
  <li>near <strong>2θ (≈6°)</strong> the CSB itself is in a null, so the signal is weak and the receiver may flag;</li>
  <li>near <strong>3θ (≈9°)</strong> DDM goes through zero <em>with reversed sense</em>: fly-up above it and fly-down below it;</li>
  <li>near <strong>5θ (≈15°)</strong> another false path appears, with normal sense but far too steep.</li>
</ul>
<p>Real installations vary. False paths are always <em>above</em> the true path, at multiples of the path angle.</p>

<div data-diagram="glideSlopeSim"></div>

<div class="callout key"><span class="callout-title">The operational defense</span><p>Procedures are designed so the aircraft <strong>intercepts the glide slope from below</strong>, at the published intercept altitude near the final approach fix. Crews cross-check altitude against distance (DME, fixes, or the marker) at the FAF. Coming down onto the path from above is what exposes an aircraft to the false paths and reversed sensing.</p></div>

<h2>Engineering takeaways</h2>
<ul>
  <li>Flight inspection checks that the signal is correct throughout the 0.45θ–1.75θ service volume, not just on the path.</li>
  <li>Monitors check path angle and sensitivity. A path angle shift of 7.5% of θ (≈0.23° at 3°) is an alarm condition.</li>
</ul>
`,
    },
  ],
  quiz: [
    { q: 'For a 3° glide path, roughly how much height is gained per nautical mile from the threshold?', options: ['≈ 100 ft', '≈ 318 ft', '≈ 500 ft', '≈ 1,000 ft'], answer: 1, explain: '6,076 ft × tan 3° ≈ 318 ft per NM.' },
    { q: 'Glide slope half-scale deflection (DDM 0.0875) occurs at what angular displacement from a path angle θ?', options: ['0.12θ', '0.24θ', '0.45θ', '1.75θ'], answer: 0, explain: '0.0875 DDM at 0.12θ (±0.36° at 3°). Full scale is at about 0.24θ.' },
    { q: 'In a null-reference glide slope, the upper (SBO) antenna height H is chosen so that:', options: ['Its first maximum is at the path angle', 'Its first null is at the path angle', 'It is exactly one wavelength high', 'It matches the localizer array height'], answer: 1, explain: 'The SBO first null at θ, H = λ/(2 sinθ), gives DDM = 0 on the path, with opposite SBO phase above and below.' },
    { q: 'Approximately what SBO antenna height is needed for a 3° null-reference glide slope at 332 MHz?', options: ['≈ 3 ft', '≈ 14 ft', '≈ 28 ft', '≈ 90 ft'], answer: 2, explain: 'λ ≈ 0.903 m; H = 0.903 / (2 × 0.0523) ≈ 8.6 m ≈ 28 ft. The CSB antenna sits at about 14 ft.' },
    { q: 'Which glide slope type is preferred where the terrain in front of the antenna is rough or sloping?', options: ['Null-reference', 'Sideband-reference', 'Capture-effect (M-array)', 'Any; terrain does not matter'], answer: 2, explain: 'The capture-effect design radiates very little at low angles, so it depends less on the near ground plane.' },
    { q: 'Why are glide slope intercepts made from below the path?', options: ['To save fuel', 'False paths only exist above the true path, so approaching from below avoids them', 'The glide slope does not radiate below the path', 'To reduce localizer interference'], answer: 1, explain: 'False paths appear at multiples of θ above the true path. Intercepting from below at the published altitude avoids them.' },
    { q: 'In the ideal null-reference model, the false path near 3θ (≈9°) has:', options: ['Normal sensing', 'Reversed sensing', 'No signal at all', 'Twice the sensitivity of the true path'], answer: 1, explain: 'DDM passes through zero with the opposite slope: fly-down below it and fly-up above it.' },
    { q: 'The glide slope service volume in elevation extends from about:', options: ['0° to 3θ', '0.45θ to 1.75θ', '0.12θ to 0.24θ', '1° to 7°'], answer: 1, explain: 'Coverage is required between 0.45θ and 1.75θ, out to 10 NM and ±8° of the localizer course.' },
  ],
});
