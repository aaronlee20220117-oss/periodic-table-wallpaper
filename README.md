# Periodic Table Wallpaper

An interactive periodic table for your Mac desktop or browser, with 118 elements, animated electron shells and six properties to explore.

**[Download the Mac wallpaper](https://github.com/aaronlee20220117-oss/periodic-table-wallpaper/releases/latest/download/Periodic-Table-Mac-Smooth.zip)** · [Standalone HTML](https://github.com/aaronlee20220117-oss/periodic-table-wallpaper/releases/latest/download/Periodic-Table-Smooth.html) · [60 fps video](https://github.com/aaronlee20220117-oss/periodic-table-wallpaper/releases/latest/download/Periodic-Table-Smooth-60fps.mp4) · [简体中文指南](README.zh-CN.md)

## Why I brought this wallpaper to Mac

On Windows, I could use [A G’s periodic table wallpaper](https://steamcommunity.com/sharedfiles/filedetails/?id=1828698678) to look up an element without leaving the desktop. I wanted to do the same on my Mac, but [Steam’s Wallpaper Engine desktop app only runs on Windows](https://help.wallpaperengine.io/en/functionality/linuxmacos.html).

That’s why I adapted the wallpaper for [Open Wallpaper Engine](https://openwallpaperengine.app/) on macOS. You can hover over an element to enlarge it, click to see its electron shells, and click its name to explore its properties.

![The pointer moves from iron to cobalt. Cobalt expands in place to show its four electron shells, then returns to the grid.](preview.gif)

The interface is in English. The table and animations work offline. Only the optional Wikipedia summary needs an internet connection.

## Set it as your Mac wallpaper

1. Install [Open Wallpaper Engine](https://openwallpaperengine.app/) on a Mac with macOS 14 or later and Metal support. This local web wallpaper works without a Steam login.
2. In **Settings → Plugins**, install the **Chromium web engine**.
3. Drag `Periodic-Table-Mac-Smooth.zip` onto the **Installed** grid. If Safari already extracted it, use **+ → Open Wallpaper…** and select the entire folder containing `project.json` and `index.html`.
4. Select **Periodic Table of Elements · Smooth**. Under **Details → Web engine**, explicitly choose **Chromium**, then click **Set Wallpaper**.

**Try it with calcium.** Move the pointer onto **Ca** without clicking. The tile should grow. Click once to see four shells and the counts **2 · 8 · 8 · 2**. Click **Calcium** to see its properties. Click the background to step back.

> **If clicks work but hovering does not**, check the web engine on this particular wallpaper. Installing Chromium leaves the selector on Automatic. Selecting Chromium restored desktop hover during testing on a Mac.

## Other ways to run it

- **Browser** — Download the standalone HTML file and open it in Safari or Chrome. You can also [download the source](https://github.com/aaronlee20220117-oss/periodic-table-wallpaper/archive/refs/heads/main.zip), extract the folder and open `index.html`. Keep its neighboring files together.
- **Plash** — Extract the wallpaper ZIP. Choose **Add Website… → Local Website…**, select the folder containing `index.html`, and turn on **Browsing Mode** to interact. See the [Plash guide](https://sindresorhus.com/guides/website-wallpaper-mac).

## Controls

| Action | Result |
| --- | --- |
| Hover over an element | Magnify the tile 1.35× without moving its neighbors. |
| Click an element | Expand it 3× in place and animate its electron shells. |
| Click the expanded symbol or surrounding area | Collapse the tile. |
| Click the English name on an expanded tile | View the six properties and the optional Wikipedia summary. |
| Hover over a category, then click it | Highlight that family and pin the selection. Click it again or click empty space to clear. |
| Open the **Atomic mass** menu | Choose which property appears on every tile. |
| Press **←** or **→**, **I**, or **Esc** | In a focused browser or preview window, switch elements, open the properties panel, or go back one step. |

The displayed properties are atomic mass, discovery year, crustal abundance, Pauling electronegativity, electron configuration and first ionization energy. A dash means the wallpaper has no value. See [Data notes](DATA.md) for units, limitations and sources.

## Desktop settings and troubleshooting

In **Details**, change the background, resize the table from 65% to 106%, or choose a default property. **Last used** remembers the selection made on the page when local storage is available.

| Symptom | What to try |
| --- | --- |
| The wallpaper is missing after import | Clear filters in **Installed**. Import the ZIP or the directory with `project.json`. The single HTML download is for browsers. |
| Hover works only in a window | Right-click the wallpaper and choose **Play in Window → Maximized Preview** to compare. On the desktop, choose **Chromium** and move over an uncovered area. Enable **Show pointer test** in Details and check whether **Moves** increases. |
| Text looks soft on a Retina screen | Choose **Settings → Performance → Quality → Texture Resolution → High Quality**. In **Settings → Optimizations**, disable **Render web wallpapers at standard resolution**. |
| Motion is choppy | Under **Settings → Performance → Quality**, try **60 FPS** first. Try 120 on a 120 Hz display. Check the battery frame rate cap if motion slows on battery. Higher settings use more power. |
| The animation is still | Check the host's pause rules and the system's reduced motion preference. |

**Show page FPS** displays the browser's animation callback rate and the host's requested limit when available. It cannot measure the panel's actual refresh rate. Both diagnostic overlays are off by default.

More help from the host project is available in [Importing wallpapers](https://github.com/deepratna-awale/open-wallpaper-engine-mac/wiki/Importing-Wallpapers), [Web wallpapers](https://github.com/deepratna-awale/open-wallpaper-engine-mac/wiki/Web-Wallpapers) and [Performance](https://github.com/deepratna-awale/open-wallpaper-engine-mac/wiki/Settings-Performance).

## Build and contribute

Open `index.html` directly for development. The runtime uses plain HTML, CSS and JavaScript. To package a single HTML file and a Mac ZIP in `dist/`, run the following with Python 3.9 or later.

```sh
python3 build.py
```

See [Contributing](CONTRIBUTING.md) for the source layout, browser tests and preview generation.

## Credits and license

This project adapts [Mike Golus's HTML/CSS periodic table](https://codepen.io/mikegolus/pen/OwrPgB) and credits [A G's Steam Workshop wallpaper](https://steamcommunity.com/sharedfiles/filedetails/?id=1828698678) for the reference design and element data. It is an independent project. Open Wallpaper Engine is a separate application.

The code is distributed under the [MIT License](LICENSE). Live Wikipedia summaries are credited to contributors on the linked articles and are available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
