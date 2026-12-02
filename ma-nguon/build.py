mux=open('/home/claude/deps/package/build/mp4-muxer.js').read()
app=''.join(open(f).read() for f in ['p1.js','p1b.js','p2.js','p3.js','p4.js','p4b.js','p4d.js','p4e.js','p4f.js','p4g.js','p5.js'])
open('app.js','w').write('{\n'+app+'\n}\n')
html=open('head.html').read()+'<script>\n'+mux+'\n</script>\n<script>\n{\n'+app+'\n}\n</script>\n</body>\n</html>\n'
open('/home/claude/index.html','w').write(html)
print(len(html))
