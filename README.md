# ILS Fundamentals — course site

A self-paced, Coursera-style course on Instrument Landing System theory for FAA engineers and technicians. It is plain HTML/CSS/JavaScript with no build step and no dependencies.

## Run it

```
python -m http.server 8123
```

Then open http://localhost:8123. Any static web server works, and the site can be hosted as-is on an internal web server or SharePoint/static host.

## Structure

| Path | Purpose |
|---|---|
| `index.html` | Page shell; loads scripts in order |
| `css/styles.css` | Design tokens (light/dark), layout, components |
| `js/util.js` | DOM/SVG helpers, sliders, ILS deviation indicator, canvas charts, drag handling |
| `js/app.js` | Hash router, progress store (localStorage), lesson/quiz/exam/certificate views |
| `js/content/moduleN.js` | Lesson HTML and quiz questions for each module |
| `js/diagrams/*.js` | Interactive diagrams, registered on `ILS.diagrams` |

## Adding content

- **Lesson**: add `{ id, title, minutes, html }` to a module's `lessons` array.
- **Diagram in a lesson**: put `<div data-diagram="name"></div>` in the lesson HTML. Optional options go in `data-opts='{"key":1}'`. A diagram is `ILS.diagrams.name = (el, opts) => cleanupFn?`.
- **Quiz question**: `{ q, options: [...], answer: <index>, explain }`. The final exam draws 20 questions evenly from all module quizzes.
- **Module**: create `js/content/moduleN.js` that calls `ILS.modules.push({...})` and add a `<script>` tag to `index.html`.

## Modules

1. Introduction to the ILS (overview diagram, marker beacon fly-through with audio)
2. Signals: modulation, DDM & SDM (modulation lab, CSB/SBO space modulation)
3. The Localizer (course simulator with width tailoring)
4. The Glide Slope (geometry calculator, image-theory patterns, false-path simulator)
5. Siting, Multipath & Critical Areas (reflector/course-bend simulator, critical area map)
6. Monitoring, Integrity & Flight Inspection (executive monitor and changeover simulator)

## Notes

- Progress is stored per browser in `localStorage`. There is no server or LMS. For tracking across a team, the next step would be SCORM/xAPI packaging or a small backend.
- The physical models are deliberately simplified teaching models. Numeric values should be reviewed by an SME against current FAA orders (6750.24, 6750.49, 8200.1, 6750.16), ICAO Annex 10 Vol. I, and the AIM before the course is used for formal training.
