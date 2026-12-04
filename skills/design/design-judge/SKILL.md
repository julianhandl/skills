---
name: design-judge
description: Judges a finished graphic design with a fixed pre-delivery checklist (squint, greyscale, contrast, spacing and typographic details, Dieter Rams) and returns one consolidated report. Each test runs as its own subagent, and the media is converted for each test. Works on an image file (poster, flyer, social post, slide, ad), a PDF (folder, brochure, print layout, deck) or a website URL. Use it whenever the user wants feedback, a critique, a review, a "Gutachten" or a quality check on a visual design, including requests like "was hältst du von dem Plakat", "prüf mal das Design", "taugt der Flyer was", "schau dir die Landingpage an" or "is this poster any good", even when they don't name the design judge. Not for reviewing frontend code, auditing accessibility in source, or creating designs.
---

# Design judge

This skill runs the same pipeline as the design judge tool on julianhandl.at, with subagents instead of API calls:

1. Prepare the media: turn it into images and build a variant of each image for every test.
2. Run seven judges in parallel. Each one does one test, sees only its own image variant and the rules for its test, and never sees another judge's work.
3. Write one report. It weighs the judges' reports against the original image, rates each test and names the most important strengths and weaknesses.

The isolation matters. A squint judge that can read the text no longer tests hierarchy. A judge that has read another judge's verdict no longer gives an independent opinion. That is why the judges are separate subagents and the orchestrator (you) writes the report.

Files:
- `references/judges.md`: the frame for every judge prompt, the situation per medium, the task of each test, and the table of judges, images, rules and models.
- `references/design-guidelines.md`: the rulebook. Judges read only their sections.
- `scripts/prepare.ts`: builds the original (long edge ≤ 1568 px), squint (600 px, blurred) and greyscale variant of each image. Run it with bun. On first use, run `bun install` in `scripts/` if `node_modules` is missing.

## 1. Inputs

You need three things:

- **The media:** an image path, a PDF path, or a URL (a `file://` path to an HTML page counts as a website).
- **The purpose:** what the graphic is for, where it is seen and who it is for, e.g. "Plakat für ein Dorffest, Aushang im Ort, Zielgruppe Familien". Every test measures against it, Rams most of all. If the user did not say and it is not obvious from the conversation, ask once. Suggest your own reading of the graphic so the user only has to confirm it.
- **The medium:** `print`, `digital` or `website`, which sets the situation the judges imagine (see `references/judges.md`). A URL is always `website`. A PDF is `print` unless the purpose says it is shown on screen (a slide deck, an e-paper). For an image, infer the medium from the purpose and ask only if it is genuinely unclear.

## 2. Prepare the media

Create a work directory, e.g. `WORK=$(mktemp -d "${TMPDIR:-/tmp}/design-judge.XXXX")`, with `src/` for the raw images. `SKILL_DIR` is the directory of this file.

- **Image** (PNG, JPEG, WebP, GIF, TIFF, SVG): pass it to `prepare.ts` directly. If sharp cannot read it (HEIC, for example), convert it first with `sips -s format png in.heic --out $WORK/src/in.png`.
- **PDF:** render the pages with `pdftoppm -png -scale-to 2000 -l 8 in.pdf $WORK/src/page`. Each page is a separate image. If the PDF has more than 8 pages, judge the first 8 and say so in the report, or ask the user which pages matter if the PDF is clearly longer (a full brochure).
- **Website:** take full-page screenshots with the Playwright CLI. It needs no MCP and writes straight into the work directory:
  ```bash
  npx -y playwright@latest screenshot --full-page --wait-for-timeout=2000 --viewport-size=1440,900 "$URL" "$WORK/src/desktop.png"
  npx -y playwright@latest screenshot --full-page --wait-for-timeout=2000 --viewport-size=390,844 "$URL" "$WORK/src/mobile.png"
  ```
  If it complains that no browser is installed, run `npx -y playwright@latest install chromium` once.
  Check the first screen of both screenshots. The CLI cannot click, so if a cookie or consent banner covers the content, use a browser MCP (chrome-devtools, Claude in Chrome) to close the banner and take the screenshots there. Otherwise judge the page as it is and say in the report that a banner covered part of it.

Then run:

```bash
cd "$SKILL_DIR/scripts" && [ -d node_modules ] || bun install
bun "$SKILL_DIR/scripts/prepare.ts" --out "$WORK/img" "$WORK/src/"*            # image, PDF pages
# website: slice the long screenshots into screens
bun "$SKILL_DIR/scripts/prepare.ts" --out "$WORK/img" --chunk 900 --max-chunks 4 "$WORK/src/desktop.png"
bun "$SKILL_DIR/scripts/prepare.ts" --out "$WORK/img" --chunk 844 --max-chunks 2 "$WORK/src/mobile.png"
```

The script prints a manifest with the original, squint and grey path and the size of each image. Look at one original yourself before you go on, to check that the conversion worked: the page rendered and the screenshot is not empty or covered by a banner.

## 3. Run the judges

Read the section "For the orchestrator" of `references/judges.md`; the judges read their frame and their task from the same file themselves, so you only send the short prompt given there. In a single message, spawn all seven judges as `general-purpose` subagents so they run in parallel. Set the `model` from the table: `details` and `rams` run once on sonnet and once on opus. Two different models give a real second opinion, and their disagreement is a signal worth reporting.

- squint gets only the `*.squint.jpg` files and greyscale only the `*.grey.jpg` files; all other judges get the originals. Give absolute paths.
- Do not add your own impression of the design to the prompts. The judges should form their own.

Each judge writes its report to `$WORK/judges/<judge>.md` and returns it. The judges run in the background: wait until all seven have reported before you write the report, because a missing judge means a test without an outcome. Then check that every file in `$WORK/judges/` ends with "Ergebnis: …"; run a judge that failed or left out the line once more.

## 4. Write the report

Now read the original images yourself, along with all seven reports. Treat the reports as material: check every claim against the image, and drop any claim the image does not support.

**Outcome per test:** take the outcome from the judges' last lines. For a test with two judges, an identical outcome stands and different outcomes become "teilweise". Labels: besteht → **erfüllt**, teilweise → **teilweise erfüllt**, fällt durch → **ausbaufähig**.

**Findings:** at most two strengths and three weaknesses, the most important first, across all tests. Merge findings that several judges report. Name each place in words, precisely enough to find it ("Datumszeile unter dem Titel", "Seite 3, rechte Spalte", "Mobil, zweiter Bildschirm"). A weakness needs a concrete fix of at most 15 words.

Write in the user's language (German by default, the judges write German) and address the user as they address you. Be appreciative and aimed at improvement: say what works, where the weakness lies and how to fix it. Estimated values such as a contrast ratio may appear, marked as estimates. Do not name models or judges in the main text.

Use this structure:

```markdown
# Gutachten: <file name or page title>

**Urteil:** <exactly two sentences: what carries the design, and where the biggest lever for improvement is>

<Overall report: four to six sentences, at most 120 words. First the overall impression, then the three most important improvements in the order to tackle them, last what must stay. Weigh and summarise; do not list the tests one by one.>

## Die fünf Tests

| Test | Ergebnis | Stand |
|---|---|---|
| Squint: Hierarchie aus der Distanz | teilweise erfüllt | <one sentence: what carries or where the weakness is, and which way to improve> |
| Graustufen: ohne Farbe | … | … |
| Kontrast: Lesbarkeit | … | … |
| Abstände und Details | … | … |
| Rams: nützlich, verständlich, ehrlich, gründlich | … | … |

## Was trägt
1. **<title, ≤ 6 words>** (<place>): <one sentence why>

## Was sich verbessern lässt
3. **<title>** (<place>): <one sentence why>. **Fix:** <≤ 15 words>

## Wo die Gutachter uneinig waren
<only if the sonnet and opus judges of details or rams contradict each other on an important point: at most two sentences on what the contradiction is and whom you follow, based on the image. Otherwise leave out this section.>

<one line: the reports of the individual judges are in $WORK/judges/>
```

Number the findings across both lists (strengths 1–2, then weaknesses), the same way the tool numbers its pins.

## Privacy

Every judge prompt says not to identify people in the images, and the same applies to the report: describe people only as image elements (position, size, crop, gaze).
