# Future of the Data Center

Two films drawn live in the browser with three.js, each with its own orchestral score, and a landing page that opens
them.

| Route        | Film                             |
|--------------|----------------------------------|
| `#footprint` | Three stages of the data center  |
| `#space`     | Orbital compute                  |

`public/` is the whole site: static files, no build step, no bundler. The films are ES modules, so open it through a
server, not from `file://`. The one exception is `public/download/orbital-compute.html`, the space film packed into a single
file that plays offline; `python3 tools/offline/pack.py` rebuilds it.

```bash
npm run dev      # serves public/ on http://localhost:3000
```

Production tracks `master` on Vercel. How the films are built, and how to test them, is in `CLAUDE.md`. Licences are
in `public/credits.txt`.
