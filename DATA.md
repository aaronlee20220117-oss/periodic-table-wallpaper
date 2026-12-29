# Element data

The wallpaper includes a local English dataset in [elements.js](elements.js). It preserves the display values and categories of the Smooth edition, adapted from [A G's periodic table](https://steamcommunity.com/sharedfiles/filedetails/?id=1828698678). The layout follows [Mike Golus's original design](https://codepen.io/mikegolus/pen/OwrPgB).

## How to read the tiles

The upper-left number is the atomic number. When you expand a tile, the numbers at the upper right count electrons in a neutral atom, from the innermost shell outward. The circles illustrate those counts. Their radii, speeds and paths are schematic.

| Field | Interpretation |
| --- | --- |
| Atomic mass | The value shown in the original table. Parenthesized integers denote a selected isotope's mass number. |
| Discovery year | A historical label. Some elements have been known since antiquity. |
| Crustal abundance | An approximate percentage in Earth's crust. Estimates vary by source and crustal model. |
| Electronegativity | Pauling scale. |
| Electron configuration | Orbital notation, often abbreviated using a noble-gas core. Some heavy-element entries are predictions. |
| First ionization energy | Energy in electronvolts (eV). |

A dash means the local dataset has no entry. Missing values do not mean zero.

## Limits of this edition

This is a visual reference. Its historical data have not been systematically reviewed against a current scientific compilation. For quantitative work, check the [IUPAC periodic table](https://iupac.org/what-we-do/periodic-table-of-elements/) or a primary data source.

Two inherited entries merit particular care. The Rg shell list ends in 17, 2, while its configuration ends in 6d¹⁰ 7s¹. The latter would give 18, 1 for those two shells. The original Cn tile uses (282), while the Royal Society of Chemistry lists [285]. See the RSC entries for [roentgenium](https://periodic-table.rsc.org/element/111/roentgenium) and [copernicium](https://periodic-table.rsc.org/element/112/copernicium).

## Offline behavior

The app reads its data locally and saves the selected property in browser storage when available. It has no analytics. Opening the Wikipedia summary sends the requested element title to English Wikipedia. The response is rendered as plain text and includes an article link. Those excerpts belong to the article contributors and are available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). They are not packaged with the wallpaper.
