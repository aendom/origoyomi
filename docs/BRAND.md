# Brand guide

How the Origoyomi name and logo are used. The code is free to use under MIT; the brand is not, see
[Name and license](#name-and-license).

## The idea

An origoyomi is a folded calendar: 折 *ori* is to fold, 暦 *goyomi* is calendar. The logo is that strip of paper, with
open folds and one filled fold, which is today.

**Only today is filled, and only today has colour.**

## The four pieces

| Piece | File | Use it for | Smallest size |
|---|---|---|---|
| Wide logo | `logo-wide` | README, link preview | 160 px wide |
| Compact logo | `logo-compact` | Splash screen, foot of the settings, profile, stickers | 120 px wide |
| App icon | `app-icon` | Installed app, app stores | 48 px |
| Symbol | `symbol` | Browser tab, taskbar, foot of the planner | 16 px |

The files are in [assets/brand](../assets/brand). Letters are outlines, so no font is needed.

| Ending | Version |
|---|---|
| none | For light backgrounds: logos with today in red, symbol in one colour |
| `-dark` | For dark backgrounds, today in amber |
| `-ink` | One colour, for print |

There is one app icon, always red. It is the fold of today seen up close, with the crease at the left.
`app-icon-small` is the symbol on the same red, already used in the 32 and 16 px files. `app-icon-square` has no
rounded corners, for systems that cut the shape themselves. `social-preview.png` is for GitHub and shared links.

## Shape and space

- Leave at least half a fold free on every side.
- Every fold rises or falls the same distance, even when one is wider, so the edges always meet.

## Colour

| Name | Value | Use |
|---|---|---|
| Ink | `#1f3a66` | Lines and letters on light |
| Paper | `#ffffff` | Light background |
| Red | `#b5402c` | Today, on light, and the app icon |
| Crease | `#983625` | The fold at the left of the app icon |
| Night | `#1b2f5e` | Dark background |
| Cream | `#f7f6ef` | Lines and letters on dark |
| Amber | `#f2b230` | Today, on dark |

Inside the planner the symbol takes the ink of the palette in use.

## Lettering

The title of the About page is the name in capitals, 700, with 折暦 beside it. Zen Kaku Gothic New, in 400, 500 and 700, for Latin letters and Japanese. In the logo the name is in capitals. In a
sentence it is written like any name: Origoyomi.

## Do not

- Flatten the folds.
- Fill another fold.
- Use other colours, or the app icon in another colour.
- Use a piece with letters below its smallest size.

## Name and license

The name and the logos identify the original project and are not covered by the MIT license. Anyone can use, change
and share the code. Whoever publishes a changed version gives it another name and another logo: replace
`assets/brand`, the browser icon and the button `#mark` in `src/index.html`, and the name on the About page. The terms
are in [assets/brand/LICENSE.md](../assets/brand/LICENSE.md).
