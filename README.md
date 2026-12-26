# StructTB-Ens — project site

A static site for the thesis *StructTB-Ens: A Structure-Informed, Label-Noise-Aware Ensemble
Framework for Predicting Essential Genes in Mycobacterium tuberculosis*
(Tashpia Afroz Nijhum, Daffodil International University, December 2026).

## Deploy to Vercel

No build step. It is plain HTML, CSS and ES modules.

```bash
npm i -g vercel      # once
vercel               # preview
vercel --prod        # production
```

Or push the folder to a Git repository and import it at vercel.com — choose
**Other / No framework**, leave the build command empty and set the output
directory to the repository root.

## Files

```
index.html                 the study — hero, pipeline, simulator, results, ranking, docking
future.html                the future page — live timeline, direction, AI, impact
css/style.css              the whole visual system
js/data.js                 every number on the site, generated from data/results.json
js/core.js                 tables, reveal animations, feature-space simulator
js/protein.js              3D backbone (hero, teaser, future hero)
js/pipeline.js             eleven-stage 2D pipeline simulation
js/rank.js                 3D ranking landscape, 3,991 proteins
js/dock.js                 3D binding-pocket docking simulation
js/vendor/three.module.min.js   Three.js r161, vendored (no CDN at runtime)
data/results.json          the source of truth for js/data.js
assets/favicon.svg
vercel.json                headers and caching
```

## Changing a number

Edit `data/results.json`, then regenerate the module:

```bash
python3 - <<'PY'
import json
j = json.load(open('data/results.json'))
open('js/data.js','w').write(
  "export const DATA = " + json.dumps(j, indent=2) + ";\nexport default DATA;\n")
PY
```

Nothing on the site hardcodes a result; tables, charts and the 3D views all read `DATA`.

## Where the numbers come from

Every figure is from the thesis: cohort counts, the eight feature families, the model
comparison, the measured cost of homology control, the pre-registered contrasts, the
label-noise audit, precision at k, the drug-target ranks and the cross-species replication.

The WHO figures on the future page are from the Global Tuberculosis Report 2026 (data year 2025)
and are attributed and linked on the page.

Two visuals are illustrations rather than computations, and both say so on the page:

* the feature-space simulator combines the measured single-family removals additively;
* the docking simulation draws a procedural surface and ligand — the rank, essentiality score,
  druggability and label are measured, the geometry is not a docking calculation.

## Notes

* Fonts load from Google Fonts with a system fallback; the site renders correctly without them.
* Three.js is vendored, so the site has no third-party runtime dependency.
* Every 3D view pauses when scrolled out of view and respects `prefers-reduced-motion`.
