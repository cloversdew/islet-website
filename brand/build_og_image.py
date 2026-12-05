"""Writes og-image.html, the picture shown when a link to the site is shared (Discord, etc.).

Run:  python build_og_image.py
Then render og-image.html to a 1200 x 630 PNG and save it as og-image.png next to index.html.
"""
import io
from build_logo import star, mark, wordmark_svg, n, PINK

W, H = 1200, 630
HORIZON = 404

SKY, BAND, BAND2, SEA, LAND, CLOUD, LIGHT, MOON = '#23224f', '#2f2e68', '#3f3d85', '#191840', '#0d0d28', '#3b3a7c', '#ffe9a8', '#f3efd9'

# Little sparkles in the sky: x, y, height, opacity
SPARKLES = [(96, 86, 9, .55), (238, 52, 6, .4), (362, 128, 7, .5), (930, 66, 10, .6), (1124, 168, 7, .45),
            (884, 132, 6, .4), (1076, 292, 6, .35), (700, 196, 6, .35), (560, 250, 5, .3), (790, 76, 5, .35),
            (150, 420, 5, .25), (940, 236, 5, .3)]


def cloud(x, y, s=1.0):
    return ('<rect x="%s" y="%s" width="%s" height="%s" rx="%s"/><rect x="%s" y="%s" width="%s" height="%s" rx="%s"/>'
            % tuple(n(v) for v in (x, y, 150 * s, 26 * s, 13 * s, x + 38 * s, y - 19 * s, 74 * s, 26 * s, 13 * s)))


def notch(cx, w, d, ear, rb):
    l, r = cx - w / 2, cx + w / 2
    return 'M%s,0L%s,0A%s,%s 0 0 0 %s,%sL%s,%sA%s,%s 0 0 1 %s,%sL%s,%sA%s,%s 0 0 1 %s,%sL%s,%sA%s,%s 0 0 0 %s,0Z' % tuple(
        n(v) for v in (l - ear, r + ear, ear, ear, r, ear, r, d - rb, rb, rb, r - rb, d, l + rb, d, rb, rb, l, d - rb, l, ear, ear, ear, l - ear))


def build():
    sky = ''.join('<path opacity="%s" d="%s"/>' % (o, star(x, y, v, v * 0.74, 0.2)) for x, y, v, o in SPARKLES)
    name, name_w = wordmark_svg('#ffffff', 262, 180)
    lockup = '<path fill="%s" fill-rule="evenodd" d="%s"/>%s' % (PINK, mark(8, 16, 224), name)
    lock_w = 262 + name_w

    # The island itself, top centre, as it looks while music plays.
    nx, nw, nd = W / 2, 296, 62
    bars = ''.join('<rect x="%s" y="%s" width="5" height="%s" rx="2.5"/>' % (n(nx + nw / 2 - 58 + i * 9), n(31 - h / 2), h)
                   for i, h in enumerate((14, 24, 18, 10)))

    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d">' % (W, H, W, H),
        '<defs>',
        '<linearGradient id="art" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a5cff"/><stop offset="1" stop-color="#ff5e8b"/></linearGradient>',
        '<radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="%s" stop-opacity=".5"/><stop offset="1" stop-color="%s" stop-opacity="0"/></radialGradient>' % (LIGHT, LIGHT),
        '<linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#141433" stop-opacity=".55"/><stop offset=".62" stop-color="#141433" stop-opacity="0"/></linearGradient>',
        '</defs>',
        '<rect width="%d" height="%d" fill="%s"/>' % (W, H, SKY),
        '<g fill="#ffffff">%s</g>' % sky,
        '<circle cx="1052" cy="150" r="44" fill="%s"/>' % MOON,
        '<circle cx="1036" cy="138" r="40" fill="%s"/>' % SKY,
        '<rect y="%d" width="%d" height="78" fill="%s"/>' % (HORIZON - 150, W, BAND),
        '<rect y="%d" width="%d" height="76" fill="%s"/>' % (HORIZON - 75, W, BAND2),
        '<g fill="%s">%s%s</g>' % (CLOUD, cloud(700, 214, 1.0), cloud(548, 316, 0.7)),
        '<rect y="%d" width="%d" height="%d" fill="%s"/>' % (HORIZON, W, H - HORIZON, SEA),
        # The islet and its lighthouse, sitting on the horizon at the right.
        '<g transform="translate(0 %d) scale(1.5) translate(-250 -332)">' % HORIZON,
        '<circle cx="935" cy="258" r="30" fill="url(#glow)"/>',
        '<ellipse cx="942" cy="337" rx="92" ry="5" fill="#000" opacity=".25"/>',
        '<rect x="931" y="258" width="8" height="32" fill="%s"/>' % LAND,
        '<circle cx="935" cy="258" r="4.5" fill="%s"/>' % LIGHT,
        '<path fill="%s" d="M850 332C880 332 898 286 936 286C968 286 980 318 1006 322C1018 324 1024 332 1034 332Z"/>' % LAND,
        '</g>',
        '<g fill="%s" opacity=".5"><rect x="992" y="424" width="70" height="4" rx="2"/><rect x="1005" y="438" width="44" height="4" rx="2"/><rect x="1016" y="452" width="22" height="4" rx="2"/></g>' % LIGHT,
        '<rect width="%d" height="%d" fill="url(#shade)"/>' % (W, H),
        # The island
        '<path fill="#000" d="%s"/>' % notch(nx, nw, nd, 16, 22),
        '<rect x="%s" y="15" width="32" height="32" rx="9" fill="url(#art)"/>' % n(nx - nw / 2 + 22),
        '<g fill="%s">%s</g>' % (PINK, bars),
        # Logo and line
        '<g transform="translate(84 150) scale(%s)">%s</g>' % (n(190 / 256.0), lockup),
        '<text x="92" y="482" fill="#ffffff" font-family="Segoe UI Variable Display, Segoe UI, sans-serif" font-size="43" font-weight="600" letter-spacing="-0.4">A little island at the top of your screen.</text>',
        '<text x="92" y="530" fill="#ffffff" fill-opacity=".72" font-family="Segoe UI Variable Text, Segoe UI, sans-serif" font-size="26">Music, calendar and weather in a notch for Windows.</text>',
        '</svg>',
    ]
    html = ('<!doctype html><meta charset="utf-8"><title>Islet link preview</title>'
            '<body style="margin:0;background:#000">' + ''.join(parts) + '</body>\n')
    io.open('og-image.html', 'w', encoding='utf-8', newline='\n').write(html)
    print('wrote og-image.html  (logo width %s)' % n(lock_w * 190 / 256.0))


if __name__ == '__main__':
    build()
