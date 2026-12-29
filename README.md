# Duotone Specimen Index

![Original symbolic tone specimen](site/art/cover.svg)

Independent fictional tone-study portfolio and actual bounded synthetic grayscale-to-two-color remapping workbench. Four 6×6 invented grayscale-byte matrices are displayed as real SVG swatches with exact symbolic encoded RGB output. No real images, physical luminance, calibrated color reproduction, photo editing, printing or optical measurement.

## Contents
- [Live site](https://brajesh31-dev.github.io/duotone-specimen-index/)
- [Specimen archive](site/work.html)
- [Tone bench](site/bench.html)
- [Model](docs/MODEL.md)
- [Design](docs/DESIGN.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Testing](docs/TESTING.md)
- [Security](SECURITY.md)
- [Contributing](CONTRIBUTING.md)

## Exact remap
Source v is an artificial grayscale byte0–255. Pivot p is64/128/192. For v≤p, t=v/(2p), else t=.5+(v−p)/(2(255−p)); optional inversion maps t→1−t. The model represents these as integer numerator/denominator ratios and rounds each channel once: linear interpolation between original dark/light endpoint bytes of Amber, Jade or Violet. This is encoded-domain arithmetic, not measured luminance, color management, linear light, physical pigment, compositing or a calibrated tone curve.

Source and mapped 6×6 SVG matrices contain the same36 artificial samples. Each cell has actual source coordinate x20+60*column, y20+60*row, width60 height60. Source is RGB(v,v,v), output is the exact mapped triple. Source histogram partitions bytes into0–63,64–127,128–191,192–255; mapped histogram partitions normalized t into four quartiles with1 counted in last. Both total36. Source at/below pivot count is independent of inversion.

Default Prism/Amber128 has source and mapped bins[3,7,11,15], low15/high21, sample(2,2) v128,t.5000,RGB(136,122,88). Prism/Jade64 maps bins[1,2,12,21], low6/high30, sample t.6675 RGB(133,173,152); inversion gives bins[21,9,3,3] and sample t.3325 RGB(82,111,98). Archive Eclipse/Amber128 low16/high20, bins[4,8,4,20].

## Interaction
Select study, palette, pivot and inversion; changes alter draft only. Apply recomputes actual SVG colors, histogram and receipts. Undo restores up to30 prior applied states; Reset returns Prism/Amber128 normal. Archive links contain only an allowlisted study. No image uploads, personal data or persistence.

```mermaid
flowchart LR
 A[Draft study palette pivot] --> B[Apply and history]
 B --> C[Fixed source bytes]
 C --> D[Piecewise rational tone]
 D --> E[Symbolic RGB swatches]
 D --> F[Mapped histogram]
 C --> G[Source histogram]
```

## Verification
Runtime uses local HTML/CSS/ES modules/SVG only. Node24 fixture verifies all4 studies×3 palettes×3 pivots×2 inversion choices=72 states and each of the36 samples. Independent exact integer ratio and BigInt channel rounding oracle checks all256 possible source bytes across each palette/pivot/inversion, plus source/mapped bins, counts, normalization and history.

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

Actual hosted browser reads every source and mapped SVG rectangle, exact position and computed color, independently recomputes rational output, checks histograms and sample receipts, keyboard/touch, draft/apply/undo/reset/archive, canonical pages/original SVGs/404, errors and document overflow at four widths and both motion preferences. Pages verifies Node and Chromium before deploy; CodeQL scans JavaScript/Actions. Verify actual final hosted results.

## Original work
Public official Framer [Farveil](https://www.framer.com/marketplace/templates/farveil/) informed broad editorial series hierarchy only. All synthetic matrices, original SVG art, source, layout and narrative are independently authored. No actual photos, source templates, copied graphics/fonts, client claims, physical color reproduction, calibration, audio, licenses, releases or registry distribution.

## Observed publication evidence (2026-12-29 UTC)
Exact source commit `e73bbf22f86c462d8f07bf922b583772c42f53b3` passed [GitHub Pages](https://github.com/brajesh31-dev/duotone-specimen-index/actions/runs/52560039949) including both Node tests, eight hosted Chromium tone journeys and deployment; [CodeQL](https://github.com/brajesh31-dev/duotone-specimen-index/actions/runs/52560039597) scanned four of four JavaScript files and two of two Actions files, with uploaded results. A second oracle used exact weighted endpoint interpolation and integer quotient/remainder rounding, checked normalized-ramp monotonicity and independently binned rational fractions. Every one of 4,608 distinct byte remaps, 13,824 RGB channels, 72 configurations and 2,592 displayed samples matched: 41,472 assertions.

Direct deployed browser confirmed Prism Amber128 normal, both actual SVG grids with 36 correctly positioned rectangles, center sample (x140,y140,w60,h60) byte128 / 0.5000 / RGB(136,122,88), source/mapped bins3,7,11,15 and low/high15/21. Jade pivot64 draft remained isolated; Apply mapped bins1,2,12,21 and sample0.6675/RGB(133,173,152). Native Space inversion is draft-only until Apply; inverted bins21,9,3,3 sample0.3325/RGB(82,111,98), source unchanged. Undo restored normal and Reset restored Prism Amber128. All four archive SVGs loaded; Eclipse archive Amber128 returned bins4,8,4,20, low/high16/20, zero sample/RGB(26,36,58). No application console errors or document overflow observed. Main only, zero open PRs/issues and zero open code-scanning, Dependabot, malware and secret-scanning alerts at inspection time. These are observed checkpoints, not guarantees of future security or physical color reproduction.
