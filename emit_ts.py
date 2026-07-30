"""
Analyze public/reference/ziggy-master.jpg to locate the background circular
"planet"/moon objects (orbiting bodies) versus irregular asteroid "debris"
rocks, using pixel data rather than manual visual estimation.

Method:
  1. Re-derive Ziggy's own bright silhouette (same threshold as
     analyze_ziggy.py) and dilate it generously so none of Ziggy's own glow
     edges are misclassified as background objects.
  2. Exclude near-black empty space (very low luminance) and Ziggy's
     silhouette, leaving background midtone content: mountains, planets,
     moons, rocks.
  3. Label connected components in the remaining midtone mask. Drop any
     component touching the image border (mountains / foreground silhouette
     are attached to an edge; free-floating orbiting objects are not).
  4. For each remaining component compute area, bounding-box aspect ratio,
     and circularity (4*pi*area / perimeter^2, perimeter estimated from the
     boundary pixel count). Round, high-circularity, near-1-aspect blobs are
     classified as "planet"; the rest as irregular "debris" rock.

Outputs scripts/out/debris_planets.json with fractional (0..1) image
coordinates and radii for each detected object, split into two lists.
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "public" / "reference" / "ziggy-master.jpg"
OUT = Path(__file__).resolve().parent / "out"
OUT.mkdir(exist_ok=True)

img = Image.open(SRC).convert("RGB")
w, h = img.size
arr = np.asarray(img).astype(np.float32)
lum = 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.0722 * arr[..., 2]

# Re-derive Ziggy's silhouette (same as analyze_ziggy.py) and dilate it so we
# never misclassify Ziggy's own glow/edge as a background object.
bright = lum > np.percentile(lum, 93)
cleaned = ndimage.binary_opening(bright, structure=np.ones((3, 3)), iterations=1)
cleaned = ndimage.binary_closing(cleaned, structure=np.ones((5, 5)), iterations=2)
ziggy_dilated = ndimage.binary_dilation(cleaned, structure=np.ones((25, 25)), iterations=1)

# Background midtone band: not near-black empty space, not Ziggy.
low, high = np.percentile(lum, [55, 92])
midtone = (lum > low) & (lum < high) & ~ziggy_dilated

# Clean speckle noise (stars) and bridge small gaps within each object.
midtone = ndimage.binary_opening(midtone, structure=np.ones((2, 2)), iterations=1)
midtone = ndimage.binary_closing(midtone, structure=np.ones((3, 3)), iterations=2)

labeled, num = ndimage.label(midtone, structure=np.ones((3, 3)))
print(f"Background midtone pass: {num} raw components")

# Use per-component bounding-box slices (ndimage.find_objects) instead of
# operating on the full w*h array per label - orders of magnitude faster
# across thousands of small candidate components.
slices = ndimage.find_objects(labeled)
objs = []
for idx, slc in enumerate(slices):
    if slc is None:
        continue
    lbl = idx + 1
    y0, x0 = slc[0].start, slc[1].start
    y1, x1 = slc[0].stop, slc[1].stop
    sub = labeled[slc] == lbl
    area = int(sub.sum())
    # Ignore tiny star-field speckle noise (area threshold roughly matches
    # the smallest visually-real rock/planet, ~0.0001 of image area) and any
    # implausibly huge midtone blob (mountain silhouette fragments).
    if area < 0.0001 * w * h or area > 0.008 * w * h:
        continue
    # Drop components touching the image border (mountains / foreground silhouette).
    if y0 <= 1 or x0 <= 1 or y1 >= h - 1 or x1 >= w - 1:
        continue
    bbox_h, bbox_w = (y1 - y0), (x1 - x0)
    aspect = min(bbox_w, bbox_h) / max(bbox_w, bbox_h)
    filled = ndimage.binary_fill_holes(sub)
    boundary = filled & ~ndimage.binary_erosion(filled)
    perimeter = max(1, int(boundary.sum()))
    circularity = 4 * np.pi * area / (perimeter ** 2)
    ys, xs = np.where(sub)
    cx, cy = xs.mean() + x0, ys.mean() + y0
    radius = (bbox_w + bbox_h) / 4
    objs.append({
        "label": int(lbl),
        "cx": float(cx) / w,
        "cy": float(cy) / h,
        "radius": float(radius) / ((w + h) / 2),
        "area": int(area),
        "aspect": float(aspect),
        "circularity": float(circularity),
    })

print(f"Kept {len(objs)} candidate objects after border/size filtering")

planets = [o for o in objs if o["circularity"] > 0.72 and o["aspect"] > 0.75 and o["area"] >= 90]
debris = [o for o in objs if o not in planets]

# Merge visually-adjacent tiny fragments of the same rock is unnecessary here
# since binary_closing already bridges small internal gaps; just sort by size.
planets.sort(key=lambda o: -o["area"])
debris.sort(key=lambda o: -o["area"])

print(f"\nPlanets/moons ({len(planets)}):")
for p in planets:
    print(f"  ({p['cx']:.3f},{p['cy']:.3f}) r={p['radius']:.4f} area={p['area']} circ={p['circularity']:.2f} aspect={p['aspect']:.2f}")

print(f"\nDebris rocks ({len(debris)}):")
for d in debris:
    print(f"  ({d['cx']:.3f},{d['cy']:.3f}) r={d['radius']:.4f} area={d['area']} circ={d['circularity']:.2f} aspect={d['aspect']:.2f}")
with open(OUT / "debris_planets.json", "w") as f:
    json.dump({"planets": planets, "debris": debris}, f, indent=2)
print(f"\nWrote {OUT / 'debris_planets.json'}")
