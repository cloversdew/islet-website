"""Draws the Islet logo files from a few numbers, so the geometry lives in one place.

Run:  python build_logo.py      (writes the SVG files next to this script)

The mark: a small cluster of stars with no background: a big four-point sparkle, a small
one beside it and a dot.
"""
import io
import math

PINK = '#ff7a9c'
INK = '#000000'
GRAPHITE = '#141415'


def n(v):
    return ('%.2f' % v).rstrip('0').rstrip('.')


def tile(x0, s, r):
    """Rounded square, clockwise from the top edge."""
    x1 = x0 + s
    return ('M%s,%sL%s,%sA%s,%s 0 0 1 %s,%sL%s,%sA%s,%s 0 0 1 %s,%sL%s,%sA%s,%s 0 0 1 %s,%sL%s,%sA%s,%s 0 0 1 %s,%sZ' % tuple(
        n(v) for v in (x0 + r, x0, x1 - r, x0, r, r, x1, x0 + r, x1, x1 - r, r, r, x1 - r, x1,
                       x0 + r, x1, r, r, x0, x1 - r, x0, x0 + r, r, r, x0 + r, x0)))


def notch(cx, top, w, d, ear, rb):
    """The island: flush with the top edge, small flared ears, round bottom corners."""
    l, r_ = cx - w / 2, cx + w / 2
    return 'M%s,%sL%s,%sA%s,%s 0 0 0 %s,%sL%s,%sA%s,%s 0 0 1 %s,%sL%s,%sA%s,%s 0 0 1 %s,%sL%s,%sA%s,%s 0 0 0 %s,%sZ' % tuple(
        n(v) for v in (l - ear, top, r_ + ear, top, ear, ear, r_, top + ear, r_, top + d - rb, rb, rb, r_ - rb, top + d,
                       l + rb, top + d, rb, rb, l, top + d - rb, l, top + ear, ear, ear, l - ear, top))


def rrect(x, y, w, h, r):
    return 'M%s,%sL%s,%sA%s,%s 0 0 1 %s,%sL%s,%sA%s,%s 0 0 1 %s,%sL%s,%sA%s,%s 0 0 1 %s,%sL%s,%sA%s,%s 0 0 1 %s,%sZ' % tuple(
        n(v) for v in (x + r, y, x + w - r, y, r, r, x + w, y + r, x + w, y + h - r, r, r, x + w - r, y + h,
                       x + r, y + h, r, r, x, y + h - r, x, y + r, r, r, x + r, y))


def star(cx, cy, v, h, pull):
    """A four-point sparkle: tall points up and down, shorter ones left and right, sides curving in.
    `pull` says how fat it is (0 = thin cross, 0.5 = a plain diamond)."""
    return 'M%s,%sQ%s,%s %s,%sQ%s,%s %s,%sQ%s,%s %s,%sQ%s,%s %s,%sZ' % tuple(n(a) for a in (
        cx, cy - v, cx + pull * h, cy - pull * v, cx + h, cy, cx + pull * h, cy + pull * v, cx, cy + v,
        cx - pull * h, cy + pull * v, cx - h, cy, cx - pull * h, cy - pull * v, cx, cy - v))


def dot(cx, cy, r):
    return 'M%s,%sA%s,%s 0 1 1 %s,%sA%s,%s 0 1 1 %s,%sZ' % tuple(n(a) for a in (cx - r, cy, r, r, cx + r, cy, r, r, cx - r, cy))


def outline_star(cx, cy, v, h, pull, t):
    """The same sparkle as a drawn outline (a second, smaller sparkle is cut out of it)."""
    return star(cx, cy, v, h, pull) + star(cx, cy, v - t * 2.6, h - t * 2.6, pull + 0.08)


def mark(x0=0, y0=0, s=256, small=False, outline=False):
    """Returns the path for the stars, drawn inside a square of side s whose corner is at x0,y0.
    The numbers below are for a 256 square."""
    k = s / 256.0

    def sx(v):
        return x0 + v * k

    def sy(v):
        return y0 + v * k

    if small:   # small-size cut: two fatter stars, no dot
        return star(sx(106), sy(128), 118 * k, 92 * k, 0.25) + star(sx(208), sy(202), 48 * k, 38 * k, 0.27)
    if outline:  # closest to a pen drawing; for large sizes only
        return (outline_star(sx(112), sy(132), 110 * k, 80 * k, 0.2, 12 * k) + outline_star(sx(204), sy(204), 46 * k, 34 * k, 0.22, 7 * k) +
                dot(sx(42), sy(52), 14 * k) + dot(sx(42), sy(52), 6.5 * k))
    return star(sx(112), sy(132), 108 * k, 78 * k, 0.18) + star(sx(204), sy(204), 44 * k, 32 * k, 0.2) + dot(sx(42), sy(52), 12 * k)


def svg(body, vb='0 0 256 256', title='Islet logo'):
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s">\n  <title>%s</title>\n%s\n</svg>\n' % (vb, title, body)


def write(name, text):
    io.open(name, 'w', encoding='utf-8', newline='\n').write(text)
    print('wrote', name)


def stars(fill=PINK, x0=0, y0=0, s=256, small=False, outline=False):
    return '  <path fill="%s" fill-rule="evenodd" d="%s"/>' % (fill, mark(x0, y0, s, small, outline))


# ---- The name, drawn as shapes (no font needed): "islet" in a plain round hand -------------
T = 22          # stroke thickness
X = 104         # x-height
ASC = 148       # height of l
BAR = 18        # horizontals are a little thinner than verticals


def pt(c, r, deg):
    a = math.radians(deg)
    return c[0] + r * math.cos(a), c[1] + r * math.sin(a)


def letter_s(x):
    r = (X - T) / 4.0
    ro, ri = r + T / 2.0, r - T / 2.0
    cx = x + ro
    c1, c2 = (cx, -X + T / 2.0 + r), (cx, -T / 2.0 - r)
    a1, a2 = -30, 150     # where the two ends are cut
    p = [pt(c1, ro, a1), (cx, c1[1] + ro), pt(c2, ri, a2), pt(c2, ro, a2), (cx, c2[1] - ro), pt(c1, ri, a1)]
    return ('M%s,%sA%s,%s 0 1 0 %s,%sA%s,%s 0 1 1 %s,%sL%s,%sA%s,%s 0 1 0 %s,%sA%s,%s 0 1 1 %s,%sZ' % tuple(
        n(v) for v in (p[0][0], p[0][1], ro, ro, p[1][0], p[1][1], ri, ri, p[2][0], p[2][1], p[3][0], p[3][1],
                       ro, ro, p[4][0], p[4][1], ri, ri, p[5][0], p[5][1]))), 2 * ro


def letter_e(x):
    R = X / 2.0
    ri = R - T
    c = (x + R, -R)
    h = BAR / 2.0
    end = 40
    p0 = (c[0] + math.sqrt(R * R - h * h), c[1] + h)
    to, ti = pt(c, R, end), pt(c, ri, end)
    bl = (c[0] - math.sqrt(ri * ri - h * h), c[1] + h)
    hl = (c[0] - math.sqrt(ri * ri - h * h), c[1] - h)
    hr = (c[0] + math.sqrt(ri * ri - h * h), c[1] - h)
    outer = 'M%s,%sA%s,%s 0 1 0 %s,%sL%s,%sA%s,%s 0 0 1 %s,%sZ' % tuple(
        n(v) for v in (p0[0], p0[1], R, R, to[0], to[1], ti[0], ti[1], ri, ri, bl[0], bl[1]))
    hole = 'M%s,%sA%s,%s 0 0 1 %s,%sZ' % tuple(n(v) for v in (hl[0], hl[1], ri, ri, hr[0], hr[1]))
    return outer + hole, 2 * R


def wordmark(x=0, base=0):
    """Returns the path data for "islet" with its left edge at x and its baseline at base."""
    parts = []
    # i: a little sparkle for the dot, over a plain stem
    parts.append(star(x + 19, base - X - 10 - 22, 22, 17, 0.2))
    parts.append(rrect(x + 8, base - X, T, X, 6))
    cur = x + 30 + 22
    d, w = letter_s(cur)
    parts.append(('S', d, base))
    cur += w + 22
    parts.append(rrect(cur, base - ASC, T, ASC, 6))
    cur += T + 22
    d, w = letter_e(cur)
    parts.append(('S', d, base))
    cur += w + 26
    parts.append(rrect(cur, base - 136, T, 136, 6))                 # t stem
    parts.append(rrect(cur - 14, base - X, T + 14 + 22, BAR, 4))     # t crossbar
    return parts, cur + T + 22 - x


def wordmark_svg(fill, x, base):
    parts, width = wordmark(x, base)
    out = []
    for p in parts:
        if isinstance(p, tuple):
            out.append('  <path fill="%s" fill-rule="evenodd" transform="translate(0 %s)" d="%s"/>' % (fill, n(p[2]), p[1]))
        else:
            out.append('  <path fill="%s" d="%s"/>' % (fill, p))
    return '\n'.join(out), width


if __name__ == '__main__':
    # Symbol
    write('islet-symbol.svg', svg(stars()))
    write('islet-symbol-black.svg', svg(stars(INK)))
    write('islet-symbol-white.svg', svg(stars('#ffffff')))
    write('islet-symbol-small.svg', svg(stars(small=True)))
    write('islet-symbol-outline.svg', svg(stars(outline=True)))

    # Name on its own, and name beside the symbol
    body, width = wordmark_svg(INK, 8, 166)
    write('islet-wordmark.svg', svg(body, '0 0 %s 182' % n(width + 16), 'Islet'))
    for name, ink, star_fill in (('islet-lockup.svg', INK, PINK), ('islet-lockup-on-dark.svg', '#ffffff', PINK),
                                 ('islet-lockup-black.svg', INK, INK), ('islet-lockup-white.svg', '#ffffff', '#ffffff')):
        body, width = wordmark_svg(ink, 262, 180)
        write(name, svg(stars(star_fill, 8, 16, 224) + '\n' + body, '0 0 %s 256' % n(262 + width + 16)))

    # Web icons (sources; the PNG and ICO files are rendered from these)
    write('web/favicon.svg', svg(stars(small=True, x0=4, y0=4, s=248), '0 0 256 256', 'Islet'))
    write('web/icon-source.svg', svg(stars(x0=16, y0=16, s=224), '0 0 256 256', 'Islet'))
    # Phone home screens can't show a see-through icon, so this one sits on the site's dark grey.
    full = '  <rect width="256" height="256" fill="%s"/>\n%s' % (GRAPHITE, stars(x0=40, y0=40, s=176))
    write('web/full-bleed-source.svg', svg(full, '0 0 256 256', 'Islet'))
