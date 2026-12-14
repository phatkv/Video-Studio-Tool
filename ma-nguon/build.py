"""Build index.html (repo root) from head.html + mp4-muxer.js + the app parts, in order."""
from pathlib import Path
HERE = Path(__file__).resolve().parent
PARTS = ['p1.js', 'p1b.js', 'p1c.js', 'p2.js', 'p2b.js', 'p2c.js', 'p2d.js', 'p2e.js', 'p2f.js', 'p3.js', 'p3b.js', 'p3c.js', 'p3d.js', 'p4.js', 'p4b.js', 'p4d.js', 'p4e.js', 'p4f.js', 'p4g.js', 'p4h.js', 'p4i.js', 'p4j.js', 'p4k.js', 'p4l.js', 'p4m.js', 'p4n.js', 'p4o.js', 'p4p.js', 'p4q.js', 'p4r.js', 'p4s.js', 'p4t.js', 'p4u.js', 'p4v.js', 'p4w.js', 'p4x.js','p4y.js','p4z.js', 'p5.js']
rd = lambda f: (HERE / f).read_text(encoding='utf-8')
mux = rd('mp4-muxer.js')
app = ''.join(rd(f) for f in PARTS)
html = rd('head.html') + '<script>\n' + mux + '\n</script>\n<script>\n{\n' + app + '\n}\n</script>\n</body>\n</html>\n'
out = HERE.parent / 'index.html'
out.write_text(html, encoding='utf-8')
print(out, len(html))
