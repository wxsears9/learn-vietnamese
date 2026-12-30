"""Builds app/data/map.js: Vietnam, its neighbours and the Bắc Ninh to Sài Gòn railway, from Natural Earth (public domain).
Usage: python3 -I tools/build_map.py ne_10m_admin_0_countries.zip ne_10m_railroads.zip app/data/map.js"""
import json, math, struct, sys, zipfile
COUNTRIES, RAIL, OUT = sys.argv[1:4]
DEG, LO, LA, SQ = 360, 101.6, 23.7, .961          # pixels in a degree, left and top edge, how much narrower a degree of longitude is here
W, H = round((110.3 - LO) * DEG * SQ), round((LA - 8.2) * DEG)
px = lambda p: ((p[0] - LO) * DEG * SQ, (LA - p[1]) * DEG)
# name, latitude, longitude, km from Hà Nội (only where checked; not used by the app yet), which side the name goes
# the first stop, Bắc Ninh, is for day 0; the other 24 are the days
STOPS = [('Bắc Ninh',21.178,106.061,None,'r'),('Hà Nội',21.0245,105.8412,0,'l'),('Phủ Lý',20.543,105.913,56,'l'),('Nam Định',20.4247,106.166,87,'r'),('Ninh Bình',20.24,105.977,115,'l'),('Thanh Hóa',19.803,105.77,176,'l'),('Vinh',18.687,105.665,319,'r'),('Hương Phố',18.184,105.717,None,'l'),('Đồng Lê',17.887,106.02,None,'l'),('Đồng Hới',17.469,106.6,522,'l'),('Đông Hà',16.809,107.089,622,'l'),('Huế',16.4566,107.578,688,'l'),('Lăng Cô',16.229,108.086,None,'l'),('Đà Nẵng',16.0714,108.209,791,'r'),('Tam Kỳ',15.564,108.479,865,'l'),('Quảng Ngãi',15.12,108.776,928,'l'),('Bồng Sơn',14.428,109.017,None,'l'),('Diêu Trì',13.806,109.145,1096,'l'),('Tuy Hòa',13.087,109.298,1198,'l'),('Giã',12.689,109.219,None,'l'),('Nha Trang',12.248,109.184,1315,'l'),('Tháp Chàm',11.597,108.948,1408,'l'),('Bình Thuận',10.964,108.017,1551,'l'),('Biên Hòa',10.957,106.819,1697,'l'),('Sài Gòn',10.782,106.677,1726,'l')]

def dbf(b):
    n, h, r = struct.unpack('<IHH', b[4:12]); f = []; p = 32
    while b[p] != 13: f.append((b[p:p+11].split(b'\0')[0].decode(), b[p+16])); p += 32
    out = []
    for i in range(n):
        q = h + i*r + 1; d = {}
        for name, l in f: d[name] = b[q:q+l].decode('utf8', 'replace').strip(' \0'); q += l
        out.append(d)
    return out
def shapes(b):
    p = 100; out = []
    while p < len(b):
        l = struct.unpack('>I', b[p+4:p+8])[0]*2; c = b[p+8:p+8+l]; p += 8+l
        if struct.unpack('<I', c[:4])[0] not in (3, 5, 13, 15, 23, 25): out.append([]); continue
        np_, nn = struct.unpack('<II', c[36:44]); parts = list(struct.unpack('<%dI' % np_, c[44:44+4*np_])) + [nn]; o = 44+4*np_
        v = struct.unpack('<%dd' % (2*nn), c[o:o+16*nn])
        out.append([[(v[2*i], v[2*i+1]) for i in range(parts[k], parts[k+1])] for k in range(np_)])
    return out
def load(path):
    z = zipfile.ZipFile(path); f = lambda e: z.read([x for x in z.namelist() if x.endswith(e)][0])
    return list(zip(dbf(f('.dbf')), shapes(f('.shp'))))
def thin(p, tol):
    """Drops points that make less than `tol` pixels of difference (Douglas-Peucker)."""
    if len(p) < 3: return p
    keep = {0, len(p)-1}; todo = [(0, len(p)-1)]
    while todo:
        a, b = todo.pop(); (x1, y1), (x2, y2) = p[a], p[b]; dx, dy = x2-x1, y2-y1; L = math.hypot(dx, dy); m, at = 0, None
        for i in range(a+1, b):
            x, y = p[i]; d = abs((x-x1)*dy - (y-y1)*dx)/L if L else math.hypot(x-x1, y-y1)
            if d > m: m, at = d, i
        if m > tol: keep.add(at); todo += [(a, at), (at, b)]
    return [p[i] for i in sorted(keep)]
def clip(p, x0, y0, x1, y1):
    """Cuts a shape down to a box."""
    for ax, lim, side in ((0, x0, 1), (0, x1, -1), (1, y0, 1), (1, y1, -1)):
        out = []; n = len(p)
        for i in range(n):
            a, b = p[i-1], p[i]; ia, ib = (a[ax]-lim)*side >= 0, (b[ax]-lim)*side >= 0
            if ia != ib: t = (lim-a[ax])/(b[ax]-a[ax]); out.append((a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t))
            if ib: out.append(b)
        p = out
        if not p: break
    return p
area = lambda p: abs(sum(p[i-1][0]*p[i][1] - p[i][0]*p[i-1][1] for i in range(len(p))))/2
def path(p, shut=True):
    q = [(round(x), round(y)) for x, y in p]; o = 'M%d %d' % q[0]
    for a, b in zip(q, q[1:]):
        if a != b: o += 'l%d %d' % (b[0]-a[0], b[1]-a[1])
    return o + ('z' if shut else '')

vn, oth = '', ''
for r, parts in load(COUNTRIES):
    mine = r['ADM0_A3'] == 'VNM'
    if not mine and r['ADM0_A3'] not in ('CHN', 'LAO', 'KHM', 'THA', 'MMR', 'MYS'): continue
    for ring in parts:
        p = clip([px(q) for q in ring], -1800, -1300, W+1800, H+1800)
        if len(p) < 4 or area(p) < (60 if mine else 700): continue
        s = path(thin(p, 1 if mine else 2.2))
        if mine: vn += s
        else: oth += s

# join the pieces of the line, end to end: down from the Chinese border to Hà Nội, then south
rail = load(RAIL); parts_of = lambda ids: [[px(q) for q in s] for i in ids for r, parts in rail if r['rwdb_rr_id'] == i for s in parts]
segs = [[px(q) for q in s] for r, parts in rail if r['scalerank'] == '4' for s in parts if 105.4 < s[0][0] < 109.6 and 10.5 < s[0][1] < 21.03 and 10.5 < s[-1][1] < 21.03 and r['rwdb_rr_id'] not in ('23013', '23015')]
north = parts_of(['22729', '22734', '22737'])
at, line = px((106.3, 21.422)), []
def join(segs):
    global at, line
    while segs:
        d, i, rev = min((min((math.dist(at, s[0]), i, False), (math.dist(at, s[-1]), i, True)) for i, s in enumerate(segs)))
        if d > 25: print('stopped: next piece is', round(d), 'px away'); break
        s = segs.pop(i); line += s[::-1] if rev else s; at = line[-1]
join(north)
first = px((STOPS[0][2], STOPS[0][1])); line = line[min(range(len(line)), key=lambda i: math.dist(line[i], first)):]
join(segs)
end = px((106.677, 10.782)); print('line ends', round(math.dist(at, end)), 'px from Sài Gòn station; pieces left', len(segs))
line = thin(line + [end], .7); run = [0]
for a, b in zip(line, line[1:]): run.append(run[-1] + math.dist(a, b))
stops, last = [], -.1
for name, la, lo, km, side in STOPS:
    p = px((lo, la)); best = (1e9, 0, None)
    for i, (a, b) in enumerate(zip(line, line[1:])):
        L2 = (b[0]-a[0])**2 + (b[1]-a[1])**2 or 1; t = max(0, min(1, ((p[0]-a[0])*(b[0]-a[0]) + (p[1]-a[1])*(b[1]-a[1]))/L2)); q = (a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t); s = run[i] + t*math.sqrt(L2)
        if s >= max(0, last) and math.dist(p, q) < best[0]: best = (math.dist(p, q), s, q)
    off, last, q = best; stops.append([name, round(q[0]), round(q[1]), round(last), side]); print('%-11s %3d px from the drawn line, at %d' % (name, off, last))
json_ = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
open(OUT, 'w').write('// Made by tools/build_map.py from Natural Earth (naturalearthdata.com, public domain). Pixels, 360 to a degree.\n// stops: name, x, y, distance along the line in pixels, side its name goes\n'
    + 'window.MAP={w:%d,h:%d,\nstops:%s,\nrail:%s,\nvn:"%s",\noth:"%s"};\n' % (W, H, json_(stops), json_([[round(x, 1), round(y, 1)] for x, y in line]), vn, oth))
print('rail points', len(line), 'length', round(run[-1]), 'vn', len(vn), 'neighbours', len(oth))
