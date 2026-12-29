# Contributing

Open `index.html` in a browser to work on the wallpaper. No installation, server or Steam directory is needed. The files in the repository root also form a complete local wallpaper folder.

## Source layout

| File | Purpose |
| --- | --- |
| `index.html` | Table container, property menu, diagnostic overlays and details panel |
| `elements.js` | Categories, colors, six properties and 118 element records |
| `wallpaper.css` | Responsive layout, hover and zoom transitions, shell animation and reduced motion |
| `wallpaper.js` | Pointer handling, keyboard navigation, host bridge, diagnostic counters and optional Wikipedia lookup |
| `project.json` | Import metadata and host settings |
| `build.py` | Offline packaging with the Python standard library |
| `browser.test.mjs` | Chromium and WebKit regression tests |
| `demo.mjs` | README animation captured from the running app |

## Test a change

Use Node.js 22 or later and npm for the optional developer tools. For a fresh checkout, run the following commands from the project root.

```sh
npm install
npx playwright install chromium webkit
npm test
```

Run just one engine with `npm test -- chromium` or `npm test -- webkit`. The tests open a local file and block external HTTP requests. To use an existing Chromium installation, set `CHROMIUM_PATH` to its executable.

The suite checks all 118 electron totals, hover boundaries, expansion, category filters, keyboard dismissal, the host settings bridge and screen edges. For changes affecting pointer input, also try the installed wallpaper on a Mac with **Web engine → Chromium**. A normal browser window cannot reproduce desktop event forwarding.

When changing a data value, include the element symbol, the old and new values, the units and a source. If a configuration changes, compare its shell counts as well. See [Data notes](DATA.md).

## Create distribution files

Using Python 3.9 or later, run the following from the repository root.

```sh
python3 build.py
node browser.test.mjs dist/Periodic-Table-Smooth.html
```

On Windows, `py -3 build.py` also works. The build inlines the data, styles and scripts into an HTML file and verifies the contents of the ZIP it creates. The ZIP has a single project folder. It contains the HTML, the preview image, project metadata, documentation and license.

To regenerate the README animation, run `npm run demo`. This uses Chromium to drive the page and sharp to encode the GIF. Only the wallpaper is captured.

## Reporting a problem

For an interaction issue, include the app version, web engine, macOS version, screen arrangement, and whether the same action works in **Play in Window**. For a rendering problem, mention the display scale and host frame rate setting. Crop personal information out of screenshots.
