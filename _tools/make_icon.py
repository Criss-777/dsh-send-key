# Renders the storefront icon for dsh-send-key (raster only: the awesome list rejects SVG).
from PIL import Image, ImageDraw

SCALE = 4
SIZE = 512 * SCALE


def lerp(a, b, t):
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))


def rounded_mask(size, radius):
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size - 1, size - 1), radius=radius, fill=255)
    return mask


def build(size):
    top = (77, 107, 254)
    bottom = (46, 69, 196)
    gradient = Image.new("RGB", (size, size))
    draw = ImageDraw.Draw(gradient)
    for y in range(size):
        draw.line((0, y, size, y), fill=lerp(top, bottom, y / (size - 1)))

    canvas = Image.new("RGB", (size, size), (255, 255, 255))
    canvas.paste(gradient, (0, 0), rounded_mask(size, round(size * 0.25)))

    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    pen = ImageDraw.Draw(layer)

    # Keycap.
    pad = size * 0.15
    cap = (pad, pad * 1.25, size - pad, size - pad * 1.25)
    pen.rounded_rectangle(cap, radius=round(size * 0.10), fill=(255, 255, 255, 255))

    # Return arrow inside the cap.
    ink = (46, 69, 196, 255)
    w = max(3, round(size * 0.055))
    x_right = cap[2] - (cap[2] - cap[0]) * 0.26
    x_left = cap[0] + (cap[2] - cap[0]) * 0.26
    y_top = cap[1] + (cap[3] - cap[1]) * 0.30
    y_bottom = cap[3] - (cap[3] - cap[1]) * 0.32

    # Stem down the right side, then along the bottom towards the left.
    pen.line((x_right, y_top, x_right, y_bottom), fill=ink, width=w)
    pen.line((x_right, y_bottom, x_left + w * 0.6, y_bottom), fill=ink, width=w)

    # Arrowhead pointing left.
    head = (cap[3] - cap[1]) * 0.17
    pen.polygon(
        (
            (x_left - head * 0.35, y_bottom),
            (x_left + head, y_bottom - head),
            (x_left + head, y_bottom + head),
        ),
        fill=ink,
    )

    return Image.alpha_composite(canvas.convert("RGBA"), layer).convert("RGB")


image = build(SIZE)
for target, name in ((512, "icon-512.png"), (180, "icon-180.png")):
    image.resize((target, target), Image.LANCZOS).save(name, "PNG", optimize=True)
    print("wrote", name, target)
