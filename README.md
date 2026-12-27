# Nebula: Open Lab Interfaces for Agentic Science

Pacific Symposium on Biocomputing (PSB) 2027 poster, board 52.
Kathleen Chen, Jian Zhou · Zhou Lab, University of Chicago

| | |
|---|---|
| Demo page (where the poster's QR code should lead) | https://kathyxchen.github.io/psb-2027-nebula/nebula/ |
| Booth view for the iPad | https://kathyxchen.github.io/psb-2027-nebula/nebula/?booth |
| Poster PDF (40 × 32 in) | https://kathyxchen.github.io/psb-2027-nebula/poster.pdf |

The printed QR code opens `https://zhoulab.io/nebula`. That address is meant to
redirect to the demo page and does not yet (see Open items).

## Working on the page

This repository is the source of the page. There is no build step: GitHub Pages
serves the files as they are, and a push to `main` is live in about a minute.

```bash
git pull
node preview.mjs     # http://127.0.0.1:8930/  and  http://127.0.0.1:8930/?booth
# edit, then check in a browser at phone width (about 390 px) and at desktop width
git commit -am "Say what changed" && git push
```

`preview.mjs` needs only Node. Use it rather than `python3 -m http.server`:
Safari will not play the clips from a server that ignores byte-range requests.

Two people and their agents push here, so pull before editing and keep commits
small. After a push, open the live page and check it.

### What is where

| Path | What it is | Edit by hand? |
|---|---|---|
| `nebula/index.html` | All of the page's text and structure | Yes |
| `nebula/hub.css` | Styles | Yes |
| `nebula/hub.js` | Clip playback, the booth view, the buttons | Yes |
| `nebula/config.js` | Settings: follow link, contact email, sign-up link, clip version | Yes |
| `nebula/sw.js` | Offline copy for the booth iPad | Rarely |
| `nebula/clips/*.mp4`, `*.jpg`, `clips.js` | The five clips, their poster frames, and the caption text and timings | No, generated |
| `index.html`, `poster.pdf`, `poster-preview.png`, `nebula/poster.pdf` | The poster and its landing page | The poster is printed |

The clips and `nebula/clips/clips.js` come from a clip pipeline (storyboard,
screen recorder, raw footage) that is not in this repository; it is on
Kathleen's machine. To change a caption or re-cut a clip, ask Kathleen. The
page reads its captions from `clips.js`, so editing them there by hand puts the
page out of step with the video.

When the clips change, raise `version` in `nebula/config.js` and `CACHE` in
`nebula/sw.js`, so phones and the booth iPad fetch the new files.

### Keep these true

- Every clip is the real tool running on one public dataset: the saturation
  mutagenesis reporter assay of the SORT1 enhancer from Kircher et al. 2019
  (GSE126550). The page's "What the clips show" note names the two staged
  parts: Mybot searches a small demo history written from this analysis, and
  the waiting job in the Hop clip is a script, not an agent. Keep that note
  accurate if the clips change.
- The numbers in the lead-in: the deposited coefficient at rs12740374 is −2.92
  in the SORT1 library (−2.74 in SORT1.2), and the paper reports increases of
  2.92 and 2.74 log2 units for T relative to G. The assay construct carries T
  at that site, so the page says the sign is "consistent with a T-to-G
  contrast". The authors' regression was not re-run.
- No claims about speed, quality or productivity. There is no benchmark or
  user study behind one.

## Open items

- [ ] `zhoulab.io/nebula` returns 404. It needs a redirect on the lab site to
      the demo page, and a redeploy.
- [ ] `followUrl` in `nebula/config.js`: the lab's social account. Until it is
      set, "Follow the lab" is a placeholder that goes nowhere.
- [ ] `contactEmail` in `nebula/config.js`: an address to publish. Until it is
      set, the page says "address coming soon".
- [ ] Before the session, fill in both, or set `previewPlaceholders` to `false`.
- [ ] Set `shareUrl` to `https://zhoulab.io/nebula` once that address works.
- [ ] The page says all four tools are open source; `jzthree/nebula-writer`
      has no license file yet.
- [ ] Not yet tried on a real iPhone or iPad, including the booth view in
      airplane mode.

## Session

Tuesday, January 5, 2027, Salon 1. Even-numbered boards present 1:30 to 2:15 PM.
