# Try-on assets

How frames get into the virtual try-on (`/try-on/`), and how to add a real product image.
Code: `src/lib/tryon/` (geometry, placement, assets, renderer) and
`src/scripts/tryon/controller.ts` (UI).

## 1. Two kinds of asset

| Kind                       | Where it comes from                                                        | When it is used                                                                                                                          |
| -------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **Drawn style** (built in) | `src/lib/tryon/styles.ts`: 12 original vector styles in 7 colors           | Always available. Also used as **"Try a similar style"** for any catalog frame without a try-on-ready image, drawn at that frame's size. |
| **Product image**          | A store's front-view image, prepared by us, plus metadata in `frames.json` | Only when `try_on.tryOnReady` is `true` and the metadata validates.                                                                      |

The 12 drawn styles are rectangle, square, round, oval, cat-eye, aviator, browline, geometric,
oversized square, rimless, classic D-frame and butterfly. They are our own simplified shapes.
Do not add copies of brand designs or trademarked model names.

## 2. Coordinates and scale

Everything is placed in **millimeters**:

- **Frame space:** x to the right of the image, y down. Drawn styles use the origin at the bridge
  center on the line through the lens centers. Product images use the origin at `bridgeAnchor`.
- **Face:** MediaPipe Face Landmarker points (see `docs/decisions.md` §3.1) give the pupils
  (468/473), the nose tip (1), the cheek edges (234/454), the face top and chin (10/152) and
  the points near the ears where temple arms pass (127/356).
- **Scale (px per mm):** the iris diameter in px ÷ 11.7 mm. When the Fit Profile has a measured
  PD, we use pupil distance in px ÷ (PD − 1.5 mm) instead. The 1.5 mm is the convergence at a
  typical 40–60 cm camera distance. Both are corrected for head turn.
- **Placement:** the point midway between the lens centers, raised by 6% of the lens height,
  sits on the midpoint between the pupils.
  - The frame rotates with the eye line (roll).
  - It narrows by cos(yaw) and cos(pitch).
  - It shifts by sin(angle) × 12 mm, because the frame sits about 12 mm in front of the eyes.
- **Temple arms:** beyond about 6° of yaw, the arm on the side facing the camera is drawn from
  its hinge to the ear point. The far arm is hidden.
- **Smoothing:** the pose values pass through a One-Euro filter (`oneEuro.ts`).

## 3. Product image requirements

Use only images the store's affiliate program allows for this use (see `docs/frames-feed.md` §5).
Then prepare the image:

1. **View:** straight-on front view, no tilt, no perspective (camera level with the lenses). No
   angled "hero" shots.
2. **Background:** removed. Use a transparent PNG (or SVG). Keep the lenses' own tint, but remove
   reflections that contain the studio.
3. **Crop:** keep the whole front, hinge to hinge. Temple arms can be left in or cropped. The
   try-on draws its own arms.
4. **Size:** about 1200–1600 px wide is plenty. Save under `public/tryon/<frame-id>.png` (same
   origin; the CSP does not allow third-party images in the try-on canvas).
5. **Measurements:** the frame's `lens_width`, `bridge`, `lens_height` and `total_width` must
   be filled in `frames.json`. `total_width` is the hinge-to-hinge front width. If it is empty,
   we use 2 × lens + bridge + 10.

## 4. Metadata

The requested metadata format is:

```json
{
  "frameId": "zenni-1234",
  "totalWidthMm": 138,
  "lensWidthMm": 53,
  "bridgeMm": 18,
  "lensHeightMm": 40,
  "bridgeAnchor": { "x": 700, "y": 150 },
  "lensCenters": [
    { "x": 425, "y": 205 },
    { "x": 975, "y": 205 }
  ],
  "templeAnchors": [
    { "x": 4, "y": 118 },
    { "x": 1396, "y": 118 }
  ],
  "tryOnReady": true
}
```

In the catalog, `frameId` and the millimeter fields already exist on the frame entry. So
`frames.json` only adds a `try_on` object with the image and the pixel anchors:

```json
"try_on": {
  "image": "/tryon/zenni-1234.png",
  "imageWidthPx": 1400,
  "imageHeightPx": 420,
  "bridgeAnchor": { "x": 700, "y": 150 },
  "lensCenters": [{ "x": 425, "y": 205 }, { "x": 975, "y": 205 }],
  "templeAnchors": [{ "x": 4, "y": 118 }, { "x": 1396, "y": 118 }],
  "tryOnReady": true
}
```

| Field                   | Meaning (image pixels, origin top-left)                                                                                     |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `bridgeAnchor`          | Center of the bridge, where it rests on the nose. Must lie between the two lens centers.                                    |
| `lensCenters`           | Boxed centers of the image-left and image-right lenses: the middle of the widest and tallest extent of each lens.           |
| `templeAnchors`         | Outer hinge points, image-left then image-right. **The distance between them equals `totalWidthMm`**, which sets the scale. |
| `imageWidthPx/HeightPx` | Size of the image file.                                                                                                     |
| `tryOnReady`            | `true` only after a person has checked the image against §3. Leave `false` (or omit `try_on`) otherwise.                    |

The build validates the shape of `try_on` (`src/content.config.ts`). At runtime,
`validateAssetMeta()` also checks the ranges and that the anchors fall inside the image. If
anything fails, the try-on falls back to the similar drawn style, so a bad image never shows.

## 5. How to measure the anchors

Open the PNG in any editor that shows cursor coordinates (for example GIMP, Photopea or Figma):

1. Hover over each hinge's outer edge, at the height where the temple attaches, and note x and y.
2. For each lens, note the leftmost, rightmost, top and bottom points. The center is the midpoint
   of each pair.
3. Note the center of the bridge at its lowest point on the nose side.
4. Check: (right hinge x − left hinge x) should be in proportion to the frame's real width. If the
   image includes extra padding, crop it or keep the anchors as they are; only the anchor distance
   sets the scale.

## 6. Testing an asset

1. Run `npm run dev`. Open `/try-on/?frame=<frame-id>`. The header should say "Shown with the
   store's own front-view image".
2. Use photo mode with a front-facing photo. The bridge should sit on the nose, and the lens centers
   should sit level with the pupils or just below them.
3. If the frame looks too big or too small, check `total_width` and the hinge anchors first.

## 7. Analytics

`tryon_started` (source, from), `tryon_frame_changed` (style, color, size, source:
drawn/similar/product, compare), `tryon_snapshot` (compare, source) and `affiliate_click`
(with `from: try-on`). No image, landmark or measurement is ever sent.
