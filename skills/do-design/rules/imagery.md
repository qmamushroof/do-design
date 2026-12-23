# Imagery

Read when the `imagery` answer is not "none", or when any screen carries a photo, illustration or cover. Photos are never the default way to fill a page: use them where the user asked for them, or where the picture is the content.

## Decide first (once, in `DESIGN.md`)
- **Which page types carry images**, and in which role. The same page type uses the same role everywhere.
- **Kind**: photo, illustration, product capture, map or chart. One treatment across the product.
- **Not allowed**: the user's `image_source` limits (for example no visible people, no generated images).
- Changing role, size or placement across several screens is a design decision: try it on one page first (`modes/iterate.md`).

## Roles (template classes)
| Role | Where | Shape | Rules |
|---|---|---|---|
| Cover (`.cover`) | Landing and section fronts | Full content width or full bleed, 20 to 30rem tall | Text sits on its own solid panel |
| Feature (`.feature`) | One per page, the focal point | Half the frame beside text | The image shows the thing the text is about |
| Card image (`.media` in `.card`) | Objects with a real picture | One fixed ratio per list | Never mixed with cards without one: use a neutral placeholder |
| Thumbnail (`.media-thumb`) | Rows, people, small objects | Square, 4 to 6rem | Must still be readable at that size, otherwise drop it |

## Placement
- An image sits inside the content frame, aligned to the grid, or spans the full width. Never loose at one side of the window: check 1920 px and 25% zoom (`shoot.mjs` reports `detached`).
- Small images floating in a wide page look like mistakes. Make them larger, give them a role, or remove them.
- Phones: covers stack above the text at 10 to 14rem; feature images follow their text. Hide an image on phones only if it is decorative.

## Crop
- The box sets the ratio (`aspect-ratio`), the image fills it (`object-fit: cover`), and each image sets its own `--focus-point` so the subject survives every width.
- Check the crop at 375, 1280 and 1920 px. Faces, signs and landmarks are never cut.

## Text over images
- Prefer a solid panel over the image. If text sits directly on a photo, a scrim must hold 4.5:1 at the brightest point behind the text, in both themes.

## Weight and loading
- Covers under 250 KB, card images under 80 KB (AVIF or WebP). Always set `width` and `height`. Lazy-load below the fold, never the first cover.

## Rights and honesty
- Record source, author and licence of every image in the handoff "Assets" section, and show credits where the licence asks for them.
- Never present a stock or generated picture as a real customer, place, product or event.
- Third-party logos: use the official file under the owner's brand rules, only to name a real service or link.
- `alt` describes what matters here. Decorative images get `alt=""`.
- No people-stock clichés (handshakes, laptop smiles).
