# AIOS — preview website

An interactive, single-file preview website for **AIOS**: *one place for every AI*.

> This is the marketing and preview site, **not** the AIOS application. Every interface on the page is a simulation using local mock data. No models are contacted and no integrations are claimed.

## What's inside

- Hero with a looping simulated run
- Scroll-driven "fragmented AI → one layer" story
- A fully interactive simulated AIOS workspace (projects, modes, UltraBuild / Infinity, Prompt Improved, context inspector)
- Universal Context™, intelligent routing, intent-scoped editing, autonomous execution, local privacy demos
- Ecosystem map, Install Packs, premium (obsidian + gold) modes, AIOS Connect settings
- Proposed pricing (clearly labelled as not final) and an early-access form

## Run it

Open `index.html` in a browser. There is no build step for visitors: it is one self-contained file (HTML, CSS and JS inline, favicon embedded).

To edit, change the files in `src/` and run `python3 build.py` to regenerate `index.html`.

## Early-access form

By default the form only saves the email in the visitor's browser (`localStorage`). To collect real sign-ups, set `WAITLIST_ENDPOINT` at the top of `src/app.js` to a form or webhook URL that accepts a JSON `POST` of `{ "email", "source" }`, then rebuild.

## Publish to GitHub Pages

```bash
./publish.sh YOUR-GITHUB-USER AIOS
```

The script only adds missing files and never overwrites or deletes anything in an existing repository.

## Notes

- Fonts: Geist and Geist Mono load from Google Fonts, with SF Pro / Inter / system fonts as fallbacks.
- Respects `prefers-reduced-motion` and `prefers-reduced-transparency`.
- Canonical URL and sitemap assume `https://theshadowninjagmd.github.io/AIOS/`. Update them if the repo is named differently.

## Licence

MIT. See `LICENSE`.
