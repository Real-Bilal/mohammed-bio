# Mohammed Bilal — Bio Site

A single-page animated profile site. Terminal boot sequence, smooth scroll
(Lenis + GSAP ScrollTrigger), animated starfield, and an interactive skills
constellation.

## File structure

```
bio-site/
├── index.html              ← open this in a browser, that's it
├── README.md                ← you are here
└── assets/
    ├── css/
    │   └── style.css        ← all styling
    ├── js/
    │   └── main.js           ← boot sequence, scroll animation, constellation
    └── resume/
        └── (put your resume PDF here — see below)
```

## How to run it

No build step, no install. Just open `index.html` in any browser.

If you want to serve it locally instead of opening the file directly
(recommended — some browsers restrict local file access oddly):

```
cd bio-site
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Things to personalize before you call this done

1. **Resume PDF** — drop your actual resume into `assets/resume/` and name
   it exactly `Mohammed_Bilal_Resume.pdf`. The download button in the
   "Resume" section already points at that path. If you'd rather use a
   different filename, open `index.html`, search for `btn-download`, and
   update the `href`.

2. **Contact info** — in `index.html`, search for the Contact section near
   the bottom and replace:
   - `hello@mohammedbilal.dev` with your real email
   - the `GitHub` and `LinkedIn` links (currently `href="#"` placeholders)
     with your real profile URLs

3. **Domain/hosting** — this is a static site, so it works as-is on GitHub
   Pages, Netlify, Vercel, or any basic web host. Just upload the whole
   `bio-site` folder.

## What's inside

- **Boot sequence** (`main.js`) — typed terminal lines, blinking cursor,
  a glitch flicker, then crossfades into the hero. Skip by pressing any
  key or clicking.
- **Scroll system** — Lenis handles the smooth-scroll feel; GSAP
  ScrollTrigger drives the hero scale/fade, section title reveals, card
  stagger-ins, and the scroll progress bar at the top.
- **Skills constellation** (`#skills-canvas` in `main.js`) — canvas-based
  node graph, two clusters (Technical / Soft Skills), connecting lines
  draw themselves in, hover a node to see its name.
- **Reduced motion** — every animated piece checks
  `prefers-reduced-motion` and falls back to a static, instant version.

## Editing content

All text content lives directly in `index.html` as plain HTML — no
templating, no data files. Search for the section by its `id`
(`#about`, `#education`, `#interests`, `#skills`, `#projects`, `#resume`,
`#goals`, `#contact`) and edit the text in place.
