# Portfolio

My personal site. Plain HTML, hand-written CSS and a little JavaScript, with no build step. The layout and visual style are modelled on [kothariji.in](https://kothariji.in/); the content is mine.

## View it

Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 4321   # then open http://localhost:4321
```

## Deploy

Any static host works: GitHub Pages, Vercel, Netlify or Cloudflare Pages. Point it at this folder; there is nothing to build.

## Layout

```
index.html                 home: hero, contributions, experience, work, builds, writing
work/storefront/index.html case study
work/kortex/index.html     case study
blog/index.html            Writing: every post, grouped by year, with a topic filter
blog/<slug>/index.html     one short post per project
css/site.css               all styles; colours and fonts are tokens at the top
js/site.js                 ticker, heatmap, monogram boop, pronunciation, post filter
data/contributions.js      snapshot of GitHub contributions (fallback)
assets/                    favicon, logos, case-study images; assets/blog/ for post figures
```

## Editing

- **Picture:** save a picture of yourself as `assets/avatar.webp` (a transparent cut-out works best) and it replaces the `pv` monogram in the hero, shown unframed and larger. Until then the monogram shows.
- **"Now" ticker:** the `.ticker__item` lines in `index.html`. `data-roll` holds alternatives, and one is picked at random each time the line comes round.
- **Repos in Builds:** the `.repo` cards in `index.html`. Star counts are typed in by hand.
- **Socials:** a LinkedIn button is commented out in `index.html`; add your URL and uncomment it.

## Writing

Each post is a plain page at `blog/<slug>/index.html`, laid out like the case studies. To add one:

1. Copy an existing post folder and rename it. Edit the title, the line under it, the byline (dates, read time, links), the tags, and the text inside `<div class="prose">`. Delete the `<p class="disclose">` note if the post doesn't need one.
2. Add a row for it to `blog/index.html` under the right year. `data-topic` on the row (`ai`, `systems`, `ml`, `web`, `tools` or `games`) is what the topic filter uses; update the counts on the filter buttons.
3. Fix the "← Newer / Older →" links on the posts either side of it.
4. To feature it on the home page, copy its row into the list between the `writing:start` and `writing:end` comments in `index.html` (links there start with `blog/`).

Posts that credit teammates or name an AI tool say so in the grey note under the tags. Keep that when editing.

## Contributions heatmap

The page fetches live data from `github-contributions-api.jogruber.de` and falls back to `data/contributions.js` if that fails (for example offline). To refresh the snapshot:

```sh
curl -s https://github-contributions-api.jogruber.de/v4/Pranay0083 -o /tmp/contrib.json
python3 - <<'PY'
import json, datetime
d = json.load(open("/tmp/contrib.json"))
years = {}
for c in d["contributions"]:
    y = c["date"][:4]
    if int(y) >= 2024:
        years.setdefault(y, []).append((c["date"], c["level"]))
levels = {y: "".join(str(l) for _, l in sorted(v)) for y, v in years.items()}
total = {y: n for y, n in d["total"].items() if y in levels}
out = {"user": "Pranay0083", "asOf": datetime.date.today().isoformat(), "total": total, "levels": levels}
open("data/contributions.js", "w").write(
    "// Snapshot of GitHub contributions, used until the live fetch in js/site.js succeeds.\n"
    "// Refresh: see README.md.\nwindow.CONTRIB = " + json.dumps(out, separators=(",", ":")) + ";\n")
PY
```
