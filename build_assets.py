"""Public-edition assets: only independently created and rights-cleared media; never load lecturer audio, transcript or source PDF."""
from pathlib import Path
import json,base64
r=Path(__file__).resolve().parent
def data(p,m='image/jpeg'):return 'data:'+m+';base64,'+base64.b64encode(p.read_bytes()).decode()
def svgdata(svg):return 'data:image/svg+xml;base64,'+base64.b64encode(svg.encode()).decode()
def card(title,scope):
 return svgdata(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600"><rect width="960" height="600" fill="#e5f3f4"/><rect x="55" y="45" width="850" height="510" rx="34" fill="#f5fbfb" stroke="#72a8a7" stroke-width="4"/><g stroke="#43868c" stroke-width="8" fill="none"><rect x="335" y="103" width="290" height="180" rx="18"/><path d="M360 260l75-75 52 47 51-61 65 89"/><circle cx="540" cy="152" r="16"/></g><text x="480" y="333" text-anchor="middle" font-family="Arial" font-size="28" fill="#1b5262" font-weight="bold">DOCUMENTARY SOURCE</text><text x="480" y="380" text-anchor="middle" font-family="Arial" font-size="29" fill="#153b4c" font-weight="bold">{title}</text><text x="480" y="420" text-anchor="middle" font-family="Arial" font-size="24" fill="#486b73">{scope}</text><text x="480" y="476" text-anchor="middle" font-family="Arial" font-size="24" fill="#a25c32" font-weight="bold">IMAGE NOT REDISTRIBUTED</text><text x="480" y="510" text-anchor="middle" font-family="Arial" font-size="22" fill="#486b73">Original source link is in the reference panel.</text></svg>''')
logo=svgdata('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="48" fill="#cce9e5" stroke="#087b88" stroke-width="4"/><path d="M16 42h88M13 60h94M16 78h88M42 16v88M60 13v94M78 16v88" stroke="#087b88" stroke-width="2"/><path d="M50 108h20" stroke="#087b88" stroke-width="5"/></svg>')
hero=data(r/'assets/atlas-hero.jpg')
assets={'logo':logo,'hero':hero,'atlasHero':hero,'atlasGown':data(r/'assets/atlas-gown-concept.png','image/png'),'atlasCutaway':data(r/'assets/atlas-fab-cutaway.jpg'),'atlasBism':data(r/'assets/atlas-bism-ornament.jpg'),'bism':'','docs':{},'photos':{},'models':{},'media':{}}
for key,duration in [('airflow',20),('deposition',30)]:
 movie=r/'assets'/f'{key}-motion.webm';poster=r/'assets'/f'{key}-motion-poster.jpg'
 assets['media'][key]={'video':data(movie,'video/webm'),'poster':data(poster),'duration':duration}
assets['models']['worker']=data(r/'assets/glb/worker.glb','model/gltf-binary')
basis=r/'deps/node_modules/three/examples/jsm/libs/basis'
assets['models']['airlock']=data(r/'assets/glb/airlock.glb','model/gltf-binary')
assets['models']['basisjs']=data(basis/'basis_transcoder.js','text/javascript')
assets['models']['basiswasm']=data(basis/'basis_transcoder.wasm','application/wasm')
cards={'0':('NIST NanoFab','Wafer handling'),'1':('NIST NanoFab','Equipment operation'),'2':('NIST NanoFab','Researcher and wafer'),'microscope':('NIST NanoFab','Optical metrology'),'wetbench':('NIST NanoFab','Wet process and PPE'),'nasa-yellow':('NASA Glenn','Historical yellow-lit bay'),'whitfield':('Sandia National Laboratories','Willis Whitfield archive'),'nist-chamber':('NIST Boulder MicroFab','Equipment chamber'),'nist-operator':('NIST NanoFab','Operator and gowning'),'nist-wafer-cleaner':('NIST NanoFab','Post-CMP wafer cleaning'),'lbl-ffu-rig':('Berkeley Lab LBNL-61684','FFU test rig'),'nist-boulder-bay':('NIST Boulder','Fabrication bay'),'nist-boulder-chase':('NIST Boulder','Service chase'),'nist-boulder-floor':('NIST Boulder','Raised-floor access'),'nist-sem-10nm':('NIST 2016','SEM line-width evidence'),'nist-defect-2013':('NIST / SEMATECH 2013','Patterned defect test array')}
assets['photos']={key:data(r/'assets/documentary'/f'{key}.jpg') if (r/'assets/documentary'/f'{key}.jpg').exists() else card(*v) for key,v in cards.items()}
(r/'src/embedded.js').write_text('export const assets='+json.dumps(assets,ensure_ascii=False)+';')
