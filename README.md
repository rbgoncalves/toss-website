# toss-website

The one-page website for [Toss](https://github.com/rbgoncalves/toss), a minimalist, open-source macOS cleanup app.

Plain HTML and CSS: no framework, no build step, no external fonts or trackers. The only scripts are the copy button and the playable deck.

## Preview

```sh
python3 -m http.server 4173
```

Then open http://localhost:4173.

## Files

- `index.html`, `style.css`: the page. Colors mirror the app's `Theme.swift` and follow the system's light or dark mode.
- `assets/`: images copied from the Toss repo's `docs/`. The demo-mode label and mouse cursor are painted out of the screenshots, so redo that when replacing them. The icon is scaled down, and the `-narrow` screenshots are crops for phones.
- `deck.js`: the playable "Keep or toss" demo, with made-up files. Without JavaScript, a screenshot shows instead.
- `copy.js`: the Copy button on the install command. Without JavaScript, clicking the command selects it.
- `.nojekyll`: tells GitHub Pages to serve the files as they are.

## Hosting on GitHub Pages

In the repository's Settings › Pages, choose **Deploy from a branch**, then `main` and `/ (root)`.

## When things change in the app

Update the copy from the app's README. The install section assumes releases are not notarized yet (hence the Open Anyway step).

## License

The Toss app is MIT licensed.
