# Press Review for Windows

Electron app showing an index of newspapers plus headlines with links to multiple articles from each:
NYT, Washington Post, WSJ, FT, Le Figaro, Le Monde, Die Welt, FAZ, La Stampa, Corriere della Sera, Il Sole 24 Ore.

## Run
Unzip `Press-Review-win32-x64.zip`, run `Press Review.exe`.

## Features
- Index chips at the top jump to each paper; sidebar filters to one paper
- Search headlines, filter by language, auto-refresh every 15 min
- Add/remove sources (any RSS/Atom URL); "Restore defaults" resets
- Articles open in your default browser (paywalls apply; only headlines, summaries and links are shown)

## Develop
    npm install
    npm start          # run
    npm test           # parser tests
    npm run dist       # on Windows: NSIS installer + portable exe

Default feed URLs are in `src/sources.js`. They were not verifiable from the build sandbox; a broken feed
shows an error under its paper and can be fixed there or replaced via "Add source".
