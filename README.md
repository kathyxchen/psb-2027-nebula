# Nebula & Hop: Open Lab Interfaces for Agentic Science

Pacific Symposium on Biocomputing (PSB) 2027 poster, board 52.
Kathleen Chen, Jian Zhou · Zhou Lab, University of Chicago

| | |
|---|---|
| QR address on the printed poster | https://zhoulab.io/nebula |
| Demo page (GitHub Pages source) | https://kathyxchen.github.io/psb-2027-nebula/nebula/ |
| Booth view for the iPad | https://kathyxchen.github.io/psb-2027-nebula/nebula/?booth |
| Poster PDF (40 × 32 in) | https://kathyxchen.github.io/psb-2027-nebula/poster.pdf |

`https://zhoulab.io/nebula` redirects to the demo page above (deployed on `jzhoulab/labsite`).

## Working on the page

This repository is the source of the page. There is no build step: GitHub Pages
serves the files as they are, and a push to `main` is live in about a minute.

```bash
git pull
node ../hub/preview.mjs   # http://127.0.0.1:8930/  and  http://127.0.0.1:8930/?booth
# edit, then check in a browser at phone width (about 390 px) and at desktop width
git commit -am "Say what changed" && git push
```

`preview.mjs` needs only Node. Use it rather than `python3 -m http.server`:
Safari will not play the videos from a server that ignores byte-range requests.

Two people and their agents push here, so pull before editing and keep commits
small. After a push, open the live page and check it.

### What is where

| Path | What it is | Edit by hand? |
|---|---|---|
| `nebula/index.html` | All of the page's text and structure (Hop → Notebook → Mybot → Writer) | Yes |
| `nebula/hub.css` | Styles | Yes |
| `nebula/hub.js` | Film switcher, clip playback, booth view, sound toggle, share button | Yes |
| `nebula/config.js` | Settings: `filmsEnabled`, `eveningNote`, follow link, contact email, sign-up link, version | Yes |
| `nebula/sw.js` | Offline copy for the booth iPad | Rarely |
| `nebula/card.jpg` | Link-preview card (1200 × 630). `index.html` names it by its full address | Rarely |
| `nebula/films/*.mp4`, `*.jpg` | Front-door vertical film (`hop-film`) and poster frame | Confirm before pushing |
| `nebula/clips/*.mp4`, `*.jpg`, `clips.js` | Four 18s Mola-storyline tool walkthroughs, poster frames, and caption timings | No, generated |
| `index.html`, `poster.pdf`, `poster-preview.png`, `nebula/poster.pdf` | The poster and its landing page | The poster is printed |

The 18-second tool clips and `nebula/clips/clips.js` come from
`hub/clips/mola/build-mola-clips.mjs` (previous SORT1 screen captures are
archived locally in `hub/clips/sort1-archive/`). To change a caption or re-cut a
tool clip, edit `compose-mola.html` / `build-mola-clips.mjs` and rebuild.

When films or clips change, raise `version` in `nebula/config.js` and `CACHE` in
`nebula/sw.js`, so phones and the booth iPad fetch the new files.

### Keep these true

- Both the vertical intro film and the four 18-second tool walkthroughs follow
  one unified *Mola* single-molecule chromatin fiber & 2D co-accessibility
  workflow, grounded in real multi-agent traffic logged across Zhou Lab Hop
  sessions on Saturday, December 26, 2026 (74 agents, 600 messages in 2 h 27 min
  across Claude Code, Codex, and Antigravity; 324 cross-company messages).
- No ungrounded claims about speed, quality, or productivity benchmarks.

## Open items

- [ ] Confirm with Jian that `nebula/films/hop-film.mp4` is ready to publish in
      this public repository.
- [ ] Add a `LICENSE` file (`MIT` or chosen license) to `jzthree/nebula-writer`.
- [ ] `followUrl`, `signupUrl`, and `contactEmail` in `nebula/config.js`: fill in
      or set `previewPlaceholders` to `false` before the session.
- [ ] Test on a real iPhone and iPad, including the `?booth` view in airplane mode.

## Session

Tuesday, January 5, 2027, Salon 1. Even-numbered boards present 1:30 to 2:15 PM.
