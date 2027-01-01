import pathlib,base64,subprocess
r=pathlib.Path(__file__).parent
def face(family,base):
 p=r/'deps/node_modules/@fontsource-variable'/base/'files'
 chunks=[]
 for suffix,range in [('arabic','U+0600-06FF,U+0750-077F,U+0870-08FF,U+200C-200D,U+FB50-FDFF,U+FE70-FEFF'),('latin','U+0000-00FF,U+2000-206F,U+2070-209F,U+2100-214F,U+2190-21FF,U+2200-22FF'),('extra',None)]:
  f=p/(base+'-'+suffix+'-wght-normal.woff2')
  if not f.exists() or range is None:continue
  data=base64.b64encode(f.read_bytes()).decode()
  chunks.append('@font-face{font-family:'+family+';src:url(data:font/woff2;base64,'+data+') format("woff2");font-weight:100 900;unicode-range:'+range+';font-display:swap}')
 return ''.join(chunks)
subprocess.run([str(r/'node_modules/.bin/esbuild'),str(r/'src/app.js'),'--bundle','--format=iife','--define:import.meta.url="https://offline.invalid/app.js"','--minify','--legal-comments=inline','--outfile='+str(r/'app.bundle.js')],check=True)
def local_font(family,weight,name):
 data=base64.b64encode((r/'assets/fonts'/name).read_bytes()).decode()
 return '@font-face{font-family:'+family+';src:url(data:font/ttf;base64,'+data+') format("truetype");font-weight:'+str(weight)+';font-display:swap}'
new_fonts=''.join(local_font(*k) for k in [('FabSans',400,'SansArabic-Regular.ttf'),('FabSans',700,'SansArabic-Bold.ttf'),('FabDisplay',700,'BarlowCondensed-Bold.ttf'),('AtlasBody','100 900','Vazirmatn.ttf'),('AtlasDisplay','100 900','Vazirmatn.ttf')])
s=(r/'src/shell.html').read_text().replace('/*__FONTS__*/',new_fonts+face('Vazirmatn','vazirmatn')+face('Estedad','estedad')).replace('/*__CSS__*/',(r/'src/style.css').read_text()+'\n'+(r/'src/studio.css').read_text()+'\n'+(r/'src/studio-v2.css').read_text()+'\n'+(r/'src/studio-v3.css').read_text()+'\n'+(r/'src/studio-v4.css').read_text()+'\n'+(r/'src/micro-defects.css').read_text()+'\n'+(r/'src/research-trends.css').read_text()+'\n'+(r/'src/esd-hbm.css').read_text()+'\n'+(r/'src/studio-review.css').read_text()).replace('/*__SCRIPT__*/',(r/'app.bundle.js').read_text().replace('</script','<\\/script'))
licenses=[]
for f in [r/'deps/node_modules/three/LICENSE',r/'deps/node_modules/@fontsource-variable/vazirmatn/LICENSE',r/'deps/node_modules/@fontsource-variable/estedad/LICENSE',r/'deps/node_modules/three/examples/jsm/libs/basis/README.md']:
 if f.exists():licenses.append(f.name+' / '+str(f.parent.name)+'\n'+f.read_text())
for name in ['OFL-Vazirmatn.txt','OFL-Fustat.txt','OFL-BarlowCondensed.txt','NOTICE-Noto.txt']:
 f=r/'assets/fonts'/name;licenses.append(f.name+'\n'+f.read_text())
s += '\n<!-- BEGIN EMBEDDED THIRD-PARTY LICENSE NOTICES\n'+('\n\n'.join(licenses)).replace('--','—')+'\nEND LICENSE NOTICES -->'
(r/'Fab-Start-01-Cleanroom.html').write_text(s)
print('Build bytes:',(r/'Fab-Start-01-Cleanroom.html').stat().st_size)
